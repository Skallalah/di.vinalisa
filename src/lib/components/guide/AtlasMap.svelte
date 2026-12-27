<script lang="ts">
	import { onMount } from 'svelte';
	import { appellationColors, areaColors } from '#lib/design/wine-styles.ts';
	import {
		appellationLists, appellationPath, appellationsOf, bottlesIn, frameBox, placeLabels, spreadLabels, standBottles, toScreen, type Appellation, type Atlas, type Bounds, type Place
	} from '#lib/domain/atlas.ts';
	import { describeWine } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import { withoutOverlap } from '#lib/map/map-view.ts';
	import { link } from '#lib/paths.ts';
	import BottleStage from '../BottleStage.svelte';

	/**
	 * Une seule carte, dont on s'approche : la région, une sous-région, une AOC. Mes bouteilles s'y tiennent
	 * sur leur AOC. Les tracés et ce qui est posé dessus suivent le même mouvement, au même rythme.
	 */
	let {
		atlas,
		place,
		wines,
		tasted,
		root,
		onopen
	}: {
		atlas: Atlas;
		place: Place;
		wines: readonly Wine[];
		/** Les adresses des AOC goûtées. */
		tasted: ReadonlySet<string>;
		/** L'adresse de la région. */
		root: string;
		onopen: (path: string) => void;
	} = $props();

	/** De loin, les bouteilles laissent voir les sous-régions. */
	const bottle = $derived(place.kind === 'region' ? { width: 26, height: 60 } : { width: 34, height: 78 });
	let view = $state({ width: 0, height: 0 });
	let isClose = $state(false);

	const area = $derived(place.kind === 'region' ? undefined : place.area);
	const chosen = $derived(place.kind === 'appellation' ? place.appellation : undefined);
	const box = $derived<Bounds>(chosen?.box ?? area?.box ?? atlas.box);
	const mine = $derived(bottlesIn(atlas, place, wines));
	const target = $derived(
		frameBox(box, view, chosen?.box ? { top: 104, side: 100, bottom: 76 } : { top: mine.length ? bottle.height + 6 : 40, side: 24, bottom: 34 }, (view.width * atlas.unit) / 2600)
	);
	/** À l'arrivée, on voit un peu plus loin que la région, puis on s'en approche. */
	const frame = $derived(
		isClose ? target : { scale: target.scale * 0.55, x: view.width / 2 + (target.x - view.width / 2) * 0.55, y: view.height / 2 + (target.y - view.height / 2) * 0.55 }
	);

	const bySize = (a: Appellation, b: Appellation) => sizeOf(b) - sizeOf(a);
	const sizeOf = ({ box: [left, top, right, bottom] = [0, 0, 0, 0] }: Appellation) => (right - left) * (bottom - top);
	const numbered = $derived(appellationLists(atlas, area).find(({ isNumbered }) => isNumbered)?.entries.filter(({ anchor }) => anchor) ?? []);
	/** Les AOC dessinées : celles de la sous-région ouverte, ou de la région quand elle n'en a pas. */
	const outlines = $derived(
		(area ? appellationsOf(atlas, area) : atlas.appellations.filter((entry) => !entry.area && (entry.level === 'local' || entry === chosen)))
			.filter(({ path }) => path)
			.sort(bySize)
	);
	const colorOf = (entry: Appellation) =>
		entry.level === 'grand-cru' ? '#3d0b0d' : appellationColors[Math.max(0, numbered.indexOf(entry)) % appellationColors.length];

	const stood = $derived.by(() => {
		const spots = mine.map(({ wine, at }) => {
			const anchor = at && toScreen(at, target);
			return { wine, anchor, ...(anchor ?? toScreen([(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], target)) };
		});
		return standBottles(spots, bottle, view.width).sort((a, b) => a.y - b.y);
	});
	const obstacles = $derived(stood.map(({ x, y }) => ({ key: '', x, y: y - bottle.height / 2, ...bottle, isFixed: true })));
	type Label = { key: string; text: string; name: string; path: string; isTasted: boolean; at: { x: number; y: number }; x: number; y: number; width: number; height: number };
	const labels = $derived.by<Label[]>(() => {
		if (!view.width || chosen) return [];
		const isNaming = !area && atlas.areas.length > 0;
		const size = numbered.length > 24 ? 19 : 25;
		const wanted = isNaming
			? atlas.areas.map(({ slug, name, anchor, box }) => ({
					key: slug, text: name, name, path: slug, isTasted: false, anchor, box, width: name.length * 7.3 + 20, height: 30
				}))
			: numbered.map((entry, index) => ({
					key: appellationPath(entry), text: `${index + 1}`, name: entry.name, path: appellationPath(entry), isTasted: tasted.has(appellationPath(entry)),
					anchor: entry.anchor!, box: entry.box!, width: size, height: size
				}));
		// Trop nombreux pour s'éloigner : les crus d'Alsace se serrent sur leur coteau.
		const spots = size < 25 ? wanted.map((label) => ({ ...label, at: toScreen(label.anchor, target), ...toScreen(label.anchor, target) })) : placeLabels(wanted, obstacles, target, view);
		return spreadLabels<Label | (typeof obstacles)[number]>([...obstacles, ...spots], view).filter((label) => 'path' in label);
	});
	const isFar = ({ at, x, y, width }: Label) => Math.hypot(at.x - x, at.y - y) > width / 2 + 3;

	/** Les villes, là où rien d'autre ne se lit. */
	const cities = $derived.by(() => {
		if (!view.width) return [];
		const taken = [...labels, ...obstacles].map(({ x, y, width, height }) => ({
			city: undefined, left: x - width / 2, right: x + width / 2, top: y - height / 2, bottom: y + height / 2
		}));
		const spots = atlas.cities.flatMap((city) => {
			const { x, y } = toScreen(city.at, target);
			const width = city.name.length * 5.8 + 14;
			if (x < 8 || y < 34 || y > view.height - 22 || x + width > view.width) return [];
			return [{ city: { name: city.name, x, y }, left: x - 5, right: x + width, top: y - 8, bottom: y + 8 }];
		});
		return withoutOverlap<{ city?: { name: string; x: number; y: number }; left: number; right: number; top: number; bottom: number }>([...taken, ...spots]).flatMap(({ city }) => city ?? []);
	});

	onMount(() => {
		// Deux images : la carte doit avoir été dessinée de loin avant de s'approcher.
		requestAnimationFrame(() => requestAnimationFrame(() => (isClose = true)));
	});
</script>

<div class={['map', { close: isClose }]} bind:clientWidth={view.width} bind:clientHeight={view.height} data-level={place.kind}>
	{#if view.width}
		<svg class="ground" width={view.width} height={view.height} aria-hidden="true">
			<g style:transform="translate({frame.x}px, {frame.y}px) scale({frame.scale})">
				<path class="land" d={atlas.land} />
				<path class="river" d={atlas.rivers} />
				{#each atlas.areas as entry, index (entry.slug)}
					<path
						class={['area', { open: area === entry, dim: (area || chosen) && area !== entry }]}
						role="presentation"
						data-area={entry.slug}
						style:--color={areaColors[index % areaColors.length]}
						d={entry.path}
						onclick={() => onopen(entry.slug)}
					/>
				{/each}
				{#each outlines as entry (entry.slug)}
					<path
						class={['outline', entry.level, { chosen: entry === chosen, dim: chosen && entry !== chosen }]}
						role="presentation"
						data-appellation={entry.slug}
						style:--color={colorOf(entry)}
						d={entry.path}
						onclick={() => onopen(appellationPath(entry))}
					/>
				{/each}
			</g>
		</svg>
		{#each cities as { name, x, y } (name)}
			<span class="city" style:transform="translate({x}px, {y}px)" aria-hidden="true">{name}</span>
		{/each}
		{#key `${area?.slug}/${chosen?.slug}`}
			<svg class="leaders" width={view.width} height={view.height} aria-hidden="true">
				{#each labels as label (label.key)}
					{#if isFar(label)}<path d="M{label.at.x} {label.at.y}L{label.x} {label.y}" /><circle cx={label.at.x} cy={label.at.y} r="2.2" />{/if}
				{/each}
				{#each stood as { wine, anchor, x, y } (wine.id)}
					{#if anchor}<path d="M{anchor.x} {anchor.y}L{x} {y}" /><circle class="foot" cx={anchor.x} cy={anchor.y} r="4" />{/if}
				{/each}
			</svg>
			<nav aria-label={area ? `Appellations, ${area.name}` : 'Sur la carte'}>
				{#each labels as { key, text, name, path, isTasted, x, y, width, height } (key)}
					<a
						class={[text === name ? 'name' : 'number', { tasted: isTasted }]}
						href={link(`${root}/${path}`)}
						data-sveltekit-reset="false"
						aria-label={name}
						style:left="{x}px"
						style:top="{y}px"
						style:min-width="{text === name ? 0 : width}px"
						style:height="{height}px">{text}</a>
				{/each}
			</nav>
		{/key}
		<ul aria-label="Mes bouteilles sur la carte">
			{#each stood as { wine, x, y }, index (wine.id)}
				<li style:transform="translate({x}px, {y}px) scale({bottle.height / 78})" style:--delay="{260 + index * 70}ms">
					<a href={link(`/collection/${wine.id}`)} aria-label={[wine.title, describeWine(wine), wine.appellation && `AOC ${wine.appellation}`].filter(Boolean).join(', ')}>
						<div><BottleStage {wine} /></div>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.map {
		--zoom: 750ms cubic-bezier(0.6, 0.02, 0.18, 1);
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.ground {
		position: absolute;
		inset: 0;
		mask-image: linear-gradient(transparent, #000 9%, #000 90%, transparent);
	}
	g {
		transform-origin: 0 0;
		transition: transform var(--zoom);
	}
	g path {
		vector-effect: non-scaling-stroke;
	}
	.land {
		fill: rgb(255 248 245 / 0.72);
		stroke: rgb(101 27 27 / 0.35);
	}
	.river {
		fill: none;
		stroke: rgb(150 105 105 / 0.5);
		stroke-width: 1.4;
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
		text-shadow: 0 0 2px #fff4f0, 0 0 2px #fff4f0, 0 0 3px #fff4f0, 0 0 4px #fff4f0, 0 0 5px #fff4f0;
		pointer-events: none;
		animation: appear var(--motion-slow) 520ms backwards;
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
</style>
