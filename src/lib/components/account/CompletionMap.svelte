<script lang="ts">
	import { tick } from 'svelte';
	import Icon from '../Icon.svelte';
	import { completionShade, regionalTitle, sortGroups, type RegionProgress } from '#lib/domain/progress.ts';
	import type { RegionName } from '#lib/domain/regions.ts';
	import { landPath, mapSize, regionShapes } from '#lib/map/france.ts';
	import { groupPlace } from '#lib/map/group-places.ts';
	import { approachRegion, moveView, showCountry, withoutOverlap, type Grip, type MapView } from '#lib/map/map-view.ts';
	import { regionLabels, type RegionLabel } from '#lib/map/region-labels.ts';

	/**
	 * Le vignoble, chaque région sous son pourcentage d'appellations bues. Deux doigts zooment, et les
	 * sous-régions montrent alors le leur. Toucher une région la range à gauche, ses chiffres à droite.
	 */
	let { regions }: { regions: readonly RegionProgress[] } = $props();

	/** Au-delà de ce grossissement, il y a la place pour les sous-régions. */
	const groupZoom = 2.2;
	const fingerSlop = 6;
	/** Avec un chiffre au-dessus du nom, l'Est est trop serré : la Bourgogne passe à l'ouest de ses vignes. */
	const labels = regionLabels.map((label): RegionLabel => {
		if (label.name === 'Bourgogne') return { ...label, x: 376, y: 240, align: 'end' };
		if (label.name === 'Jura') return { ...label, y: 230 };
		return label;
	});

	let frame: HTMLElement;
	let back = $state<HTMLButtonElement>();
	let box = $state({ width: 393, height: 420 });
	let selected = $state<RegionName>();
	/** La vue laissée par les doigts. */
	let held = $state.raw<MapView>();
	/** La carte suit les doigts sans délai ; elle ne glisse que d'une vue à l'autre. */
	let isGliding = $state(false);

	const byName = $derived(new Map(regions.map((entry) => [entry.name, entry])));
	const region = $derived(selected && byName.get(selected));
	const country = $derived(showCountry(box));
	const view = $derived.by(() => {
		if (selected) return approachRegion(box, regionShapes.find(({ name }) => name === selected)!.bounds);
		return held ?? country;
	});
	const place = (x: number, y: number) => `translate(${view.x + x * view.scale}px, ${view.y + y * view.scale}px)`;

	/** De près, les sous-régions passent d'abord : le nom d'une région s'efface s'il en couvre une. */
	const shown = $derived.by(() => {
		if (selected || view.scale < country.scale * groupZoom) return { groups: [], hidden: new Set<string>() };
		const boxOf = (width: number, height: number, x: number, y: number, align = 'center') => {
			const half = width / 2;
			const [left, top] = [view.x + x * view.scale, view.y + y * view.scale];
			const middle = left + (align === 'start' ? half : align === 'end' ? -half : 0);
			return { left: middle - half, right: middle + half, top: top - height / 2, bottom: top + height / 2 };
		};
		const names = labels.map(({ name, x, y, align }) => ({ ...boxOf(Math.max(name.length * 7.2, 40), 38, x, y, align), name, group: undefined }));
		const wanted = regions.flatMap(({ name, groups }) =>
			groups.flatMap((group) => {
				const at = group.title === regionalTitle ? undefined : groupPlace(group);
				return at ? [{ ...boxOf(group.title.length * 6.8 + 52, 26, ...at), name: `${name} ${group.title}`, group: { ...group, at } }] : [];
			})
		);
		const kept = withoutOverlap([...wanted, ...names]);
		return {
			groups: kept.flatMap(({ name, group }) => (group ? [{ key: name, ...group }] : [])),
			hidden: new Set<string>(names.filter((label) => !kept.includes(label)).map(({ name }) => name))
		};
	});

	async function select(name: RegionName) {
		isGliding = true;
		held = undefined;
		selected = name;
		await tick();
		back?.focus({ preventScroll: true });
	}
	async function showAll() {
		if (!selected && !held) return;
		const from = selected;
		isGliding = true;
		selected = held = undefined;
		await tick();
		if (from) frame.querySelector<HTMLElement>(`[data-label="${from}"]`)?.focus({ preventScroll: true });
	}

	/** Safari zoome toute la page si le geste n'est pas retenu, ce qu'un écouteur passif ne permet pas. */
	function followFingers(node: HTMLElement) {
		let grip: Grip | undefined;
		let fingers = 0;
		const read = (touches: TouchList): Grip => {
			const { left, top } = node.getBoundingClientRect();
			const [a, b = a] = [...touches];
			return {
				x: (a.clientX + b.clientX) / 2 - left,
				y: (a.clientY + b.clientY) / 2 - top,
				spread: Math.max(Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), 1)
			};
		};
		const hold = ({ touches }: TouchEvent) => {
			fingers = touches.length;
			grip = fingers ? read(touches) : undefined;
			// Revenue à sa taille, la carte rend le doigt à la page.
			if (!fingers && held && held.scale < country.scale * 1.05) held = undefined;
		};
		const move = (event: TouchEvent) => {
			const { touches } = event;
			// Un seul doigt fait défiler la page, sauf quand la carte est zoomée.
			if (!grip || touches.length !== fingers || (fingers < 2 && !held)) return;
			event.preventDefault();
			const next = read(touches);
			if (fingers < 2 && isGliding && Math.hypot(next.x - grip.x, next.y - grip.y) < fingerSlop) return;
			const from = view;
			isGliding = false;
			selected = undefined;
			held = moveView(from, grip, next, box);
			grip = next;
		};
		// Le pavé tactile d'un ordinateur envoie son pincement comme une molette avec Ctrl.
		const wheel = (event: WheelEvent) => {
			if (!event.ctrlKey) return;
			event.preventDefault();
			const { left, top } = node.getBoundingClientRect();
			const at = { x: event.clientX - left, y: event.clientY - top, spread: 1 };
			const next = moveView(view, at, { ...at, spread: Math.exp(-event.deltaY / 100) }, box);
			isGliding = false;
			selected = undefined;
			held = next.scale < country.scale * 1.05 ? undefined : next;
		};
		const events = new AbortController();
		const options = { passive: false, signal: events.signal };
		node.addEventListener('touchstart', hold, options);
		node.addEventListener('touchmove', move, options);
		node.addEventListener('touchend', hold, options);
		node.addEventListener('touchcancel', hold, options);
		node.addEventListener('wheel', wheel, options);
		return () => events.abort();
	}
</script>

<div
	class={['map', { gliding: isGliding, chosen: selected }]}
	role="group"
	aria-label="Carte de ma progression"
	bind:this={frame}
	bind:clientWidth={box.width}
	bind:clientHeight={box.height}
	{@attach followFingers}
>
	<div class="ground">
		<svg
			viewBox="0 0 {mapSize.width} {mapSize.height}"
			style:width="{mapSize.width * country.scale}px"
			style:transform="translate({view.x}px, {view.y}px) scale({view.scale / country.scale})"
			aria-hidden="true"
		>
			<path class="land" role="presentation" d={landPath} onclick={() => selected && showAll()} />
			<!-- Une bordure invisible, dessous, agrandit les petites régions sous le doigt. -->
			{#each regionShapes as { name, path } (name)}
				<path class="touch" role="presentation" d={path} onclick={() => select(name)} />
			{/each}
			{#each regionShapes as { name, path } (name)}
				<path
					class={['region', { other: selected && name !== selected }]}
					role="presentation"
					data-region={name}
					d={path}
					style:--shade="{completionShade(byName.get(name)!) * 100}%"
					onclick={() => select(name)}
				/>
			{/each}
		</svg>
	</div>
	{#each labels as { name, x, y, align } (name)}
		{@render regionLabel(byName.get(name)!, place(x, y), align)}
	{/each}
	{#each shown.groups as { key, title, percent, at } (key)}
		<span class="label group center" style:transform={place(...at)}>{title} <b>{percent}&nbsp;%</b></span>
	{/each}
	{#if region}
		<section aria-label={region.name}>
			<h4>{region.name}</h4>
			<p class="score">{region.percent}&nbsp;%</p>
			<p>{region.tasted || 'Aucune'} appellation{region.tasted > 1 ? 's' : ''} sur {region.total}</p>
			{#if region.groups.length > 1}
				<ul>
					{#each sortGroups(region.groups) as { title, percent } (title)}
						<li class={{ none: !percent }}><span>{title}</span> <b>{percent}&nbsp;%</b><i style:--part="{percent}%"></i></li>
					{/each}
				</ul>
			{/if}
		</section>
	{/if}
	{#if selected || held}
		<button class="back" bind:this={back} onclick={showAll}><Icon name="back" size={18} />Toute la France</button>
	{/if}
</div>

{#snippet regionLabel(entry: RegionProgress, transform: string, align: string)}
	<button
		class={['label', align, { covered: shown.hidden.has(entry.name) }]}
		style:transform
		data-label={entry.name}
		inert={!!selected || shown.hidden.has(entry.name)}
		aria-label="{entry.name}, {entry.percent} % des appellations, {entry.tasted} sur {entry.total}"
		onclick={() => select(entry.name)}
	>
		<b>{entry.percent}&nbsp;%</b>{entry.name}
	</button>
{/snippet}

<style>
	.map {
		--glide: 1000ms cubic-bezier(0.3, 0.9, 0.25, 1);
		position: relative;
		display: grid;
		height: 430px;
		margin-inline: calc(-1 * var(--gutter));
		overflow: hidden;
		touch-action: pan-y;
		user-select: none;
		-webkit-user-select: none;
	}
	.ground {
		position: absolute;
		inset: 0;
		mask-image: linear-gradient(transparent, #000 5%, #000 95%, transparent);
	}
	/* La carte s'efface sous les chiffres. */
	.ground::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(90deg, transparent 40%, var(--color-paper) 56%);
		opacity: 0;
		pointer-events: none;
		transition: opacity var(--motion-slow);
	}
	.chosen .ground::after {
		opacity: 1;
	}
	svg {
		display: block;
		overflow: visible;
		transform-origin: 0 0;
	}
	.gliding svg,
	.gliding .label {
		transition: transform var(--glide), opacity var(--motion-base);
	}
	.land {
		fill: #fff;
		stroke: rgb(60 25 15 / 0.42);
		stroke-width: 1.1;
		vector-effect: non-scaling-stroke;
	}
	.region {
		fill: color-mix(in oklab, var(--color-wine) var(--shade), #e4dad3);
		fill-rule: evenodd;
		cursor: pointer;
		transition: opacity var(--motion-slow);
	}
	.region:active {
		fill: #000;
	}
	.other {
		opacity: 0.35;
	}
	.touch {
		fill: transparent;
		stroke: transparent;
		stroke-width: 24;
		pointer-events: all;
		cursor: pointer;
	}
	.label {
		position: absolute;
		top: 0;
		left: 0;
		display: grid;
		justify-items: center;
		font: 700 12px/1.1 var(--font-ui);
		white-space: nowrap;
		color: var(--color-ink);
		text-shadow: 0 0 3px #fff, 0 0 3px #fff, 0 0 5px #fff;
	}
	/* Le doigt a plus de place que le texte n'en prend. */
	button.label {
		padding: 5px 4px;
	}
	.label b {
		font: 400 23px/0.95 var(--font-display);
		letter-spacing: -0.04em;
		font-variant-numeric: lining-nums;
		color: var(--accent);
	}
	/* Posée sur les vignes, une étiquette a besoin de son propre fond. */
	.group {
		display: block;
		padding: 5px 9px;
		border-radius: 12px;
		background: rgb(255 255 255 / 0.92);
		text-shadow: none;
		pointer-events: none;
	}
	.group b {
		margin-left: 3px;
		font: 800 13px/1 var(--font-ui);
		letter-spacing: 0;
	}
	.start {
		translate: 0 -50%;
		justify-items: start;
	}
	.center {
		translate: -50% -50%;
	}
	.end {
		translate: -100% -50%;
		justify-items: end;
	}
	.covered,
	.chosen .label {
		opacity: 0;
	}
	section {
		position: relative;
		align-self: center;
		justify-self: end;
		width: 48%;
		padding-right: var(--gutter);
		font-size: 14px;
		font-weight: 600;
		line-height: 1.2;
		animation: arrive var(--motion-slow) 180ms var(--motion-ease-out) both;
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateX(28px);
		}
	}
	h4 {
		font: 400 27px/1 var(--font-display);
		letter-spacing: -0.04em;
	}
	.score {
		margin: 4px 0 6px;
		font: 400 clamp(46px, 15.6vw, 62px)/0.95 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
		color: var(--accent);
	}
	ul {
		display: grid;
		gap: 9px;
		margin-top: 16px;
	}
	li {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: end;
		gap: 4px 8px;
	}
	li b {
		font-weight: 800;
		font-variant-numeric: tabular-nums;
		color: var(--accent);
	}
	.none b {
		font-weight: 600;
		color: var(--text-soft);
	}
	i {
		grid-column: 1 / -1;
		height: 3px;
		border-radius: 2px;
		background: linear-gradient(90deg, var(--accent) var(--part), var(--rule) var(--part));
	}
	.back {
		position: absolute;
		left: 8px;
		bottom: 8px;
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding-inline: 12px 16px;
		border-radius: 22px;
		background: var(--accent);
		color: var(--on-accent);
		font-size: 14px;
		font-weight: 700;
	}
</style>
