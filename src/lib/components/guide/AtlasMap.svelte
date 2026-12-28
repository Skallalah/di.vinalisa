<script lang="ts">
	import { onMount } from 'svelte';
	import { appellationColors, areaColors } from '#lib/design/wine-styles.ts';
	import {
		appellationLists, appellationPath, appellationsOf, bottlesIn, frameBox, groundBox, placeLabels, regionalFolder, spreadLabels, standBottles, toScreen,
		type Appellation, type Atlas, type AtlasDetails, type Bounds, type Frame, type Ground, type Place, type Point
	} from '#lib/domain/atlas.ts';
	import { cruGroups, parentsOf } from '#lib/domain/cru-ranks.ts';
	import { describeWine } from '#lib/domain/format.ts';
	import type { RegionName } from '#lib/domain/regions.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import { loadDetails } from '#lib/map/atlas.ts';
	import { followFingers } from '#lib/map/follow-fingers.ts';
	import { moveWithin, withoutOverlap } from '#lib/map/map-view.ts';
	import { link } from '#lib/paths.ts';
	import BottleStage from '../BottleStage.svelte';

	/**
	 * Une seule carte, la France entière, dont on s'approche : la région, une sous-région, une AOC, puis ses vignes.
	 * Mes bouteilles s'y tiennent sur leur AOC. Les tracés et ce qui est posé dessus suivent le même mouvement.
	 */
	let {
		region,
		atlas,
		ground,
		place,
		wines,
		tasted,
		root,
		cover,
		isHeld = $bindable(false),
		onopen
	}: {
		region: RegionName;
		atlas: Atlas;
		ground: Ground;
		place: Place;
		wines: readonly Wine[];
		/** Les adresses des AOC goûtées. */
		tasted: ReadonlySet<string>;
		/** L'adresse de la région. */
		root: string;
		/** Ce que la page pose sur la carte : son titre en haut, sa feuille en bas. */
		cover: { top: number; bottom: number };
		/** Vrai quand la carte a été prise en main : la page lui laisse la place. */
		isHeld?: boolean;
		onopen: (path: string) => void;
	} = $props();

	/** À partir de là, on s'est assez approché du lieu pour en voir le détail. */
	const nearZoom = 1.7;
	/** Et là, assez éloigné pour que ses étiquettes n'aient plus de place. */
	const awayZoom = 0.55;

	/** De loin, les bouteilles laissent voir les sous-régions. */
	const bottle = $derived(place.kind === 'region' ? { width: 26, height: 60 } : { width: 34, height: 78 });
	let view = $state({ width: 0, height: 0 });
	let isClose = $state(false);
	/** La vue laissée par les doigts, et celle pour laquelle les étiquettes ont été placées. Changer de lieu l'oublie. */
	let grabbed = $state.raw<{ place: Place; frame: Frame; settled: Frame }>();
	const held = $derived(grabbed?.place === place ? grabbed : undefined);

	$effect(() => {
		isHeld = !!held;
	});

	const area = $derived(place.kind === 'region' ? undefined : place.area);
	const chosen = $derived(place.kind === 'appellation' ? place.appellation : undefined);
	/** Un cru que nos cartes ne dessinent pas, comme Goulaine, se montre sur son AOC. */
	const focus = $derived(chosen && !chosen.box ? parentsOf(atlas, chosen)[0] : chosen);
	const box = $derived<Bounds>(focus?.box ?? area?.box ?? atlas.box);
	const country = $derived(groundBox(atlas, ground.box));
	const mine = $derived(bottlesIn(atlas, place, wines));
	const target = $derived.by(() => {
		const margin = focus?.box ? { top: 86, side: 78, bottom: 36 } : { top: mine.length ? bottle.height : 20, side: 24, bottom: 26 };
		return frameBox(box, view, { ...margin, top: margin.top + cover.top, bottom: margin.bottom + cover.bottom }, (view.width * atlas.unit) / 2600);
	});
	const whole = $derived(frameBox(country, view, { top: cover.top, side: 12, bottom: cover.bottom + 12 }));
	/** À l'arrivée, on voit la France entière, puis on s'approche de la région. */
	const frame = $derived(held?.frame ?? (isClose ? target : whole));
	/** La vue pour laquelle tout est rangé : pendant un geste, les étiquettes suivent leur lieu sans changer de place entre elles. */
	const settled = $derived(held?.settled ?? target);
	const isNear = $derived(settled.scale > target.scale * nearZoom);
	const isAway = $derived(settled.scale < target.scale * awayZoom);
	/** Prise en main, la carte ne garde au-dessus d'elle que la ligne du retour. */
	const top = $derived(held ? Math.min(cover.top, 72) : cover.top);
	/** La place libre entre le titre et la feuille. */
	const free = $derived({ width: view.width, height: view.height - cover.bottom });
	const header = $derived({ key: '', x: view.width / 2, y: top / 2 - 4, width: view.width, height: top - 8, isFixed: true });
	const isSeen = ({ x, y }: { x: number; y: number }) => x > 6 && x < free.width - 6 && y > top && y < free.height - 6;

	const edges = ({ x, y, width, height }: { x: number; y: number; width: number; height: number }) => ({
		left: x - width / 2, right: x + width / 2, top: y - height / 2, bottom: y + height / 2
	});

	const bySize = (a: Appellation, b: Appellation) => sizeOf(b) - sizeOf(a);
	const sizeOf = ({ box: [left, top, right, bottom] = [0, 0, 0, 0] }: Appellation) => (right - left) * (bottom - top);
	const numbered = $derived(appellationLists(atlas, area).find(({ isNumbered }) => isNumbered)?.entries.filter(({ anchor }) => anchor) ?? []);
	/** Les crus de l'AOC ouverte, ou ses voisins quand on est déjà sur un cru. Trop nombreux, leurs noms couvriraient la carte. */
	const crus = $derived.by(() => {
		if (!chosen || !area) return [];
		const crusOf = (entry: Appellation) => cruGroups(atlas, entry).flatMap(({ entries }) => entries);
		const own = crusOf(chosen);
		const found = [...new Set(own.length ? own : parentsOf(atlas, chosen).flatMap(crusOf))].filter(({ path }) => path);
		return found.length > 12 ? [] : found;
	});
	/** Les AOC dessinées : celles de la sous-région ouverte ; de près, celles de toute la région. */
	const outlines = $derived(
		(area ? appellationsOf(atlas, area) : atlas.appellations.filter((entry) => entry === chosen || (entry.level === 'local' && (!entry.area || isNear))))
			.filter((entry) => entry.path && (entry.level !== 'cru' || crus.includes(entry) || (isNear && !chosen)))
			.sort(bySize)
	);
	const colorOf = (entry: Appellation) =>
		entry.level === 'grand-cru' || entry.level === 'cru' ? '#3d0b0d' : appellationColors[Math.max(0, (area ? numbered : outlines).indexOf(entry)) % appellationColors.length];

	const folder = $derived(place.kind === 'region' ? undefined : (area?.slug ?? regionalFolder));
	let details = $state.raw<{ folder: string } & AtlasDetails>();
	$effect(() => {
		const wanted = folder;
		if (wanted && details?.folder !== wanted) loadDetails(region, wanted).then((found) => found && wanted === folder && (details = { folder: wanted, ...found }));
	});
	const known = $derived(details?.folder === folder ? details : undefined);
	/** Les vraies vignes : celles de l'AOC ouverte, ou de toutes quand on s'approche d'une sous-région. */
	const vines = $derived(
		(chosen ? [chosen] : isNear ? outlines.filter(({ level }) => level === 'local') : []).flatMap((entry) => {
			const { slug } = entry;
			const path = known?.vines[slug];
			return path ? [{ slug, path, color: entry === chosen ? undefined : colorOf(entry) }] : [];
		})
	);

	/** De combien un lieu a bougé depuis que tout est rangé. */
	const carry = <T,>(item: T, at: Point) => {
		const [now, then] = held ? [toScreen(at, frame), toScreen(at, settled)] : [{ x: 0, y: 0 }, { x: 0, y: 0 }];
		return { ...item, across: now.x - then.x, down: now.y - then.y };
	};

	const stood = $derived.by(() => {
		if (isAway) return [];
		const middle: Point = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
		const spots = mine.flatMap(({ wine, at }) => {
			const anchor = at && toScreen(at, settled);
			// La carte déplacée, une bouteille reste sur son lieu : hors de l'écran s'il n'y est plus.
			if (held && !(anchor && isSeen(anchor))) return [];
			return [{ wine, anchor, at: at ?? middle, ...(anchor ?? toScreen(middle, settled)) }];
		});
		return standBottles(spots, bottle, view.width).sort((a, b) => a.y - b.y);
	});
	const obstacles = $derived([header, ...stood.map(({ x, y }) => ({ key: '', x, y: y - bottle.height / 2, ...bottle, isFixed: true }))]);
	type Label = { key: string; text: string; name: string; path: string; isTasted: boolean; anchor: Point; box: Bounds; at: { x: number; y: number }; x: number; y: number; width: number; height: number };
	const labels = $derived.by<Label[]>(() => {
		if (!view.width || isAway) return [];
		const named = (entry: Appellation) => ({
			key: appellationPath(entry), text: entry.name, name: entry.name, path: appellationPath(entry), isTasted: tasted.has(appellationPath(entry)),
			anchor: entry.anchor!, box: entry.box!, width: entry.name.length * 6.9 + 20, height: 28
		});
		const isNaming = !area && atlas.areas.length > 0;
		const size = numbered.length > 24 ? 19 : 25;
		const wanted = chosen
			? crus.filter((entry) => entry !== chosen).map(named)
			: isNear
				? outlines.filter(({ level, anchor }) => level === 'local' && anchor).map(named)
				: isNaming
					? atlas.areas.map(({ slug, name, anchor, box }) => ({
							key: slug, text: name, name, path: slug, isTasted: false, anchor, box, width: name.length * 7.3 + 20, height: 30
						}))
					: numbered.map((entry, index) => ({ ...named(entry), text: `${index + 1}`, width: size, height: size }));
		const seen = wanted.filter(({ anchor }) => !held || isSeen(toScreen(anchor, settled)));
		// De près, chaque nom se pose sur son vignoble ; les petits attendent que l'on s'approche encore.
		if (isNear && !chosen) {
			const taken = obstacles.map((item) => ({ label: undefined, ...edges(item) }));
			const named = seen.map((label) => ({ ...label, at: toScreen(label.anchor, settled), ...toScreen(label.anchor, settled) }));
			const inside = named.filter(({ x, width }) => x > width / 2 && x < free.width - width / 2);
			return withoutOverlap<{ label?: Label } & ReturnType<typeof edges>>([...taken, ...inside.map((label) => ({ label, ...edges(label) }))]).flatMap(({ label }) => label ?? []);
		}
		// Trop nombreux pour s'éloigner : les crus d'Alsace se serrent sur leur coteau.
		const isTight = size < 25 && !chosen && !isNaming;
		const spots = isTight ? seen.map((label) => ({ ...label, at: toScreen(label.anchor, settled), ...toScreen(label.anchor, settled) })) : placeLabels(seen, obstacles, settled, free);
		return spreadLabels<Label | (typeof obstacles)[number]>([...obstacles, ...spots], free).filter((label) => 'path' in label);
	});
	const isFar = ({ at, x, y, width }: Label) => Math.hypot(at.x - x, at.y - y) > width / 2 + 3;

	/** Les villes, là où rien d'autre ne se lit ; de près, les villages aussi. */
	const cities = $derived.by(() => {
		if (!view.width) return [];
		type Spot = { city?: { name: string; at: Point; x: number; y: number; isVillage: boolean }; left: number; right: number; top: number; bottom: number };
		const feet = labels.map(({ at }) => ({ ...at, width: 8, height: 8 }));
		const taken: Spot[] = [...labels, ...obstacles, ...feet].map(edges);
		const names = new Set(atlas.cities.map(({ name }) => name));
		const villages = chosen || isNear ? (known?.villages.filter(({ name }) => !names.has(name)) ?? []) : [];
		const all = [...atlas.cities.map((city) => ({ ...city, isVillage: false })), ...villages.map((city) => ({ ...city, isVillage: true }))];
		const spots = all.flatMap(({ name, at, isVillage }): Spot[] => {
			const { x, y } = toScreen(at, settled);
			const width = name.length * 5.8 + 14;
			if (!isSeen({ x, y }) || x + width > view.width) return [];
			// Un peu d'air autour de chacune : la carte respire, et le zoom en montre davantage.
			return [{ city: { name, at, x, y, isVillage }, left: x - 9, right: x + width + 4, top: y - 12, bottom: y + 12 }];
		});
		return withoutOverlap<Spot>([...taken, ...spots]).flatMap(({ city }) => city ?? []).slice(0, isAway ? 6 : 16);
	});

	const fingers = followFingers({
		isHeld: () => !!held,
		onmove(from, to) {
			const start = held ?? { frame: target, settled: target };
			grabbed = {
				place,
				settled: start.settled,
				frame: moveWithin(start.frame, from, to, { box: view, bounds: country, farthest: whole.scale, closest: Math.max(target.scale * 2, (view.width * atlas.unit) / 1800) })
			};
		},
		onrelease() {
			if (!held) return;
			const { frame } = held;
			// Revenue à peu près à sa place, la carte s'y remet et rend le doigt à la page.
			const isBack = Math.abs(frame.scale / target.scale - 1) < 0.06 && Math.hypot(frame.x - target.x, frame.y - target.y) < 30;
			// Au plus loin, la France se remet au milieu : elle n'est jamais coupée.
			const rest = frame.scale < whole.scale * 1.15 ? whole : frame;
			grabbed = isBack ? undefined : { place, frame: rest, settled: rest };
		}
	});

	onMount(() => {
		// Deux images : la carte doit avoir été dessinée de loin avant de s'approcher.
		requestAnimationFrame(() => requestAnimationFrame(() => (isClose = true)));
	});
</script>

<div
	class={['map', { moving: held && frame !== settled }]}
	bind:clientWidth={view.width}
	bind:clientHeight={view.height}
	data-level={place.kind}
	data-detail={isAway ? 'far' : isNear ? 'near' : 'home'}
	{@attach fingers}
>
	{#if view.width}
		<svg class="ground" width={view.width} height={view.height} aria-hidden="true">
			<g style:transform="translate({frame.x}px, {frame.y}px) scale({frame.scale})">
				<g transform="scale({1000 / atlas.unit}) translate({-atlas.origin[0]} {-atlas.origin[1]})">
					<path class="abroad" d={ground.abroad} />
					<path class="france" d={ground.france} />
					<path class="department" d={ground.departments} />
				</g>
				<path class="river" d={atlas.rivers} />
				<g transform="scale({1000 / atlas.unit}) translate({-atlas.origin[0]} {-atlas.origin[1]})"><path class="river main" d={ground.rivers} /></g>
				{#each atlas.areas as entry, index (entry.slug)}
					<path
						class={['area', { open: area === entry || (!area && !chosen && isNear), dim: (area || chosen) && area !== entry }]}
						role="presentation"
						data-area={entry.slug}
						style:--color={areaColors[index % areaColors.length]}
						d={entry.path}
						onclick={() => onopen(entry.slug)}
					/>
				{/each}
				{#each outlines as entry (appellationPath(entry))}
					<path
						class={['outline', entry.level, { chosen: entry === chosen, dim: chosen && entry !== chosen && !crus.includes(entry), lit: vines.some(({ slug }) => slug === entry.slug) }]}
						role="presentation"
						data-appellation={entry.slug}
						style:--color={colorOf(entry)}
						d={entry.path}
						onclick={() => onopen(appellationPath(entry))}
					/>
				{/each}
				{#each vines as { slug, path, color } (slug)}<path class="vine" style:--color={color} data-vine={slug} d={path} />{/each}
			</g>
		</svg>
		{#each cities.map((city) => carry(city, city.at)) as { name, x, y, across, down, isVillage } (name)}
			<span class={['city', { village: isVillage }]} style:transform="translate({x + across}px, {y + down}px)" aria-hidden="true">{name}</span>
		{/each}
		{#key `${area?.slug}/${chosen?.slug}`}
			<svg class="leaders" width={view.width} height={view.height} aria-hidden="true">
				{#each labels.filter(isFar).map((label) => carry(label, label.anchor)) as label (label.key)}
					<g transform="translate({label.across} {label.down})"><path d="M{label.at.x} {label.at.y}L{label.x} {label.y}" /><circle cx={label.at.x} cy={label.at.y} r="2.2" /></g>
				{/each}
				{#each stood.map((spot) => carry(spot, spot.at)) as { wine, anchor, x, y, across, down } (wine.id)}
					{#if anchor}<g transform="translate({across} {down})"><path d="M{anchor.x} {anchor.y}L{x} {y}" /><circle class="foot" cx={anchor.x} cy={anchor.y} r="4" /></g>{/if}
				{/each}
			</svg>
			<nav aria-label={area ? `Appellations, ${area.name}` : 'Sur la carte'}>
				{#each labels.map((label) => carry(label, label.anchor)) as { key, text, name, path, isTasted, x, y, width, height, across, down } (key)}
					<a
						class={[text === name ? 'name' : 'number', { tasted: isTasted }]}
						href={link(`${root}/${path}`)}
						data-sveltekit-reset="false"
						aria-label={name}
						style:left="{x + across}px"
						style:top="{y + down}px"
						style:min-width="{text === name ? 0 : width}px"
						style:height="{height}px">{text}</a>
				{/each}
			</nav>
		{/key}
		<ul aria-label="Mes bouteilles sur la carte">
			{#each stood.map((spot) => carry(spot, spot.at)) as { wine, x, y, across, down }, index (wine.id)}
				<li style:transform="translate({x + across}px, {y + down}px) scale({bottle.height / 78})" style:--delay="{260 + index * 70}ms">
					<a href={link(`/collection/${wine.id}`)} aria-label={[wine.title, describeWine(wine), wine.appellation && `AOC ${wine.appellation}`].filter(Boolean).join(', ')}>
						<div><BottleStage {wine} /></div>
					</a>
				</li>
			{/each}
		</ul>
		{#if held}<button style:bottom="{cover.bottom + 10}px" onclick={() => (grabbed = undefined)}>Recentrer</button>{/if}
	{/if}
</div>

<style>
	.map {
		--zoom: 750ms cubic-bezier(0.6, 0.02, 0.18, 1);
		position: absolute;
		inset: 0;
		overflow: hidden;
		touch-action: pan-y;
		user-select: none;
		-webkit-user-select: none;
	}
	.ground {
		position: absolute;
		inset: 0;
	}
	.ground > g {
		transform-origin: 0 0;
		transition: transform var(--zoom);
	}
	/* Sous les doigts, la carte suit sans délai. */
	.moving .ground > g,
	.moving li {
		transition: none;
	}
	.ground path {
		vector-effect: non-scaling-stroke;
	}
	.france {
		fill: #fcfaf6;
		stroke: rgb(101 27 27 / 0.5);
		stroke-width: 1.1;
	}
	/* Les pays voisins se devinent : on est en France. */
	.abroad {
		fill: rgb(255 255 255 / 0.3);
	}
	.department {
		fill: none;
		stroke: rgb(139 104 88 / 0.26);
		stroke-width: 0.8;
	}
	.river {
		fill: none;
		stroke: #cfc3b7;
		stroke-width: 1.2;
		stroke-linejoin: round;
	}
	.river.main {
		stroke: #c4b5a7;
		stroke-width: 2.8;
	}
	.area,
	.outline {
		cursor: pointer;
		stroke: #fff;
		stroke-linejoin: round;
		transition: fill-opacity var(--motion-base), opacity var(--motion-base);
	}
	/* Le liseré de sa couleur garde visible, de loin, un vignoble tout en parcelles. */
	path.area:not(.outline) {
		fill: var(--color);
		stroke: var(--color);
		stroke-width: 2.4;
		fill-opacity: 0.9;
	}
	path.area:not(.outline):active {
		fill-opacity: 1;
	}
	path.area.open:not(.outline) {
		stroke-width: 1.2;
		fill-opacity: 0.14;
		stroke: rgb(101 27 27 / 0.55);
		pointer-events: none;
	}
	path.area.dim:not(.outline) {
		stroke-opacity: 0.25;
		fill-opacity: 0.2;
		stroke-width: 0.6;
	}
	.outline {
		fill: var(--color);
		fill-opacity: 0.66;
		stroke-width: 1.2;
		animation: appear var(--motion-slow) 220ms backwards;
	}
	/* Ce qui couvre toute la sous-région se devine en pointillé, sous les autres. */
	/* Les vraies vignes, parcelle par parcelle, sur le terroir éclairci. */
	.vine {
		fill: var(--color, var(--color-wine));
		fill-rule: evenodd;
		pointer-events: none;
		animation: appear var(--motion-slow) 420ms backwards;
	}
	.outline.area,
	.outline.regional {
		fill-opacity: 0;
		stroke: rgb(101 27 27 / 0.6);
		stroke-dasharray: 3 4;
		stroke-width: 0.9;
		pointer-events: none;
	}
	.outline.dim {
		fill-opacity: 0.16;
		stroke-width: 0.6;
	}
	.outline.area.dim {
		opacity: 0;
	}
	.outline.chosen {
		fill: var(--color-wine);
		fill-opacity: 0.86;
		stroke: #000;
		stroke-dasharray: none;
		stroke-width: 1.6;
	}
	.outline.chosen.lit {
		fill-opacity: 0.24;
		stroke: var(--color-wine);
	}
	.outline.lit:not(.chosen) {
		fill-opacity: 0.3;
	}
	@keyframes appear {
		from {
			opacity: 0;
		}
	}
	.city {
		position: absolute;
		top: 0;
		left: 0;
		font-size: 11px;
		font-weight: 600;
		line-height: 16px;
		margin-top: -8px;
		padding-left: 8px;
		white-space: nowrap;
		color: #4b2622;
		text-shadow: 0 0 2px #fcfaf6, 0 0 2px #fcfaf6, 0 0 3px #fcfaf6, 0 0 4px #fcfaf6, 0 0 5px #fcfaf6;
		pointer-events: none;
		animation: appear var(--motion-slow) 520ms backwards;
	}
	.village {
		font-weight: 500;
		font-size: 10.500px;
	}
	.city::before {
		content: '';
		position: absolute;
		left: -2px;
		top: 6px;
		width: 4px;
		height: 4px;
		border-radius: 50%;
		background: #000;
	}
	.leaders {
		position: absolute;
		inset: 0;
		pointer-events: none;
		stroke: #000;
		stroke-width: 0.9;
		animation: appear var(--motion-base) 640ms backwards;
	}
	.leaders circle {
		stroke: none;
	}
	.leaders .foot {
		fill: var(--color-wine);
		stroke: #fff;
	}
	nav a {
		position: absolute;
		display: grid;
		place-items: center;
		translate: -50% -50%;
		font-weight: 800;
		white-space: nowrap;
		animation: pop var(--motion-base) 560ms var(--motion-spring) backwards;
	}
	nav a:active {
		scale: 0.92;
	}
	.name {
		padding-inline: 10px;
		background: #fff;
		color: var(--color-wine);
		font-size: 12.500px;
		clip-path: polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%);
	}
	/* Le doigt a droit à plus que l'étiquette. */
	.name::after,
	.number::after {
		content: '';
		position: absolute;
		inset: -7px -4px;
	}
	.number {
		border-radius: 50%;
		border: 1.3px solid #000;
		background: #fff;
		color: #000;
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}
	.number[style*='19px'] {
		font-size: 10px;
	}
	.number.tasted {
		background: var(--color-wine);
		color: #fff;
	}
	@keyframes pop {
		from {
			opacity: 0;
			scale: 0.5;
		}
	}
	li {
		position: absolute;
		top: 0;
		left: 0;
		width: 34px;
		height: 78px;
		margin: -78px 0 0 -17px;
		transform-origin: 50% 100%;
		transition: transform var(--zoom);
	}
	li a {
		position: absolute;
		inset: 0;
		animation: land var(--motion-slow) var(--delay) var(--motion-spring) backwards;
	}
	li a > div {
		position: absolute;
		inset: 0 auto 0 50%;
		height: 100%;
		transform: translateX(-50%);
		transform-origin: 50% 100%;
		transition: scale var(--motion-base) var(--motion-ease-out);
	}
	li a:active > div {
		scale: 1.12;
	}
	@keyframes land {
		from {
			opacity: 0;
			transform: translateY(-46px);
		}
	}
	button {
		position: absolute;
		left: 50%;
		translate: -50%;
		min-height: 44px;
		padding-inline: 20px;
		background: var(--accent);
		color: var(--on-accent);
		font-size: 14px;
		font-weight: 700;
		clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
		animation: appear var(--motion-base) backwards;
	}
</style>
