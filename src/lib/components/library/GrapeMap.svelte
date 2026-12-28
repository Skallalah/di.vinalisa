<script lang="ts">
	import { tick } from 'svelte';
	import { describeGrapeIn, regionsGrowing, type GrapeEntry } from '#lib/domain/grapes.ts';
	import type { RegionName } from '#lib/domain/regions.ts';
	import { landPath, mapSize, regionShapes } from '#lib/map/france.ts';
	import { approachRegion, showCountry } from '#lib/map/map-view.ts';
	import { regionLabels, type RegionLabel } from '#lib/map/region-labels.ts';
	import Icon from '../Icon.svelte';
	import NoData from '../NoData.svelte';

	/**
	 * Où pousse un cépage : la carte au trait blanc des fiches cépages. Toucher une région la rapproche à gauche,
	 * avec sa part et ses sols à droite. Ses arômes sont dessous, donnés par la page.
	 */
	let { grape, title, selected = $bindable() }: { grape: GrapeEntry; title: string; selected?: RegionName } = $props();

	/** Avec sa part dessous, le nom de la Bourgogne passe à gauche de ses vignes : à droite, il toucherait le Jura. */
	const besideVines: Partial<Record<RegionName, Partial<RegionLabel>>> = { Bourgogne: { x: 336, y: 222, align: 'end' } };

	let frame: HTMLElement;
	let back = $state<HTMLButtonElement>();
	let box = $state({ width: 393, height: 380 });

	const growing = $derived(regionsGrowing(grape.name));
	const shapes = $derived(regionShapes.filter(({ name }) => growing.some(({ region }) => region === name)));
	const labels = $derived(regionLabels.flatMap((label) => growing.filter(({ region }) => region === label.name).map(({ percent }) => ({ ...label, ...besideVines[label.name], percent }))));
	const chosen = $derived(selected && describeGrapeIn(grape, selected));
	const country = $derived(showCountry(box));
	const view = $derived(selected ? approachRegion(box, regionShapes.find(({ name }) => name === selected)!.bounds) : country);

	async function select(name: RegionName) {
		selected = name;
		await tick();
		back?.focus({ preventScroll: true });
	}
	async function showAll() {
		const from = selected;
		selected = undefined;
		await tick();
		frame.querySelector<HTMLElement>(`[data-label="${from}"]`)?.focus({ preventScroll: true });
	}
</script>

<div class={['map', { chosen }]} role="group" aria-label="Où pousse le {grape.name}" bind:this={frame} bind:clientWidth={box.width} bind:clientHeight={box.height}>
	<div class="ground">
		<svg
			viewBox="0 0 {mapSize.width} {mapSize.height}"
			style:width="{mapSize.width * country.scale}px"
			style:transform="translate({view.x}px, {view.y}px) scale({view.scale / country.scale})"
			aria-hidden="true"
		>
			<path class="land" d={landPath} />
			<!-- Une bordure invisible, dessous, agrandit les petites régions sous le doigt. -->
			{#each shapes as { name, path } (name)}<path class="touch" role="presentation" d={path} onclick={() => select(name)} />{/each}
			{#each shapes as { name, path } (name)}
				<path class={['region', { other: selected && name !== selected }]} role="presentation" d={path} onclick={() => select(name)} />
			{/each}
		</svg>
	</div>
	{#each labels as { name, x, y, align, percent } (name)}
		<button
			class={['label', align]}
			style:transform="translate({view.x + x * view.scale}px, {view.y + y * view.scale}px)"
			data-label={name}
			inert={!!selected}
			onclick={() => select(name)}
		>
			{name}{#if percent}<b>{percent}&nbsp;%</b>{/if}
		</button>
	{/each}
	{#if chosen}
		{#key chosen.region}
			<section aria-label="{title}, {chosen.region}">
				<h3>{chosen.region}</h3>
				{#if chosen.percent}
					<p class="score">{chosen.percent}&nbsp;%</p>
					<p>des cépages {chosen.among ? { 'En rouge': 'rouges', 'En blanc': 'blancs' }[chosen.among] : 'de la région'}</p>
				{:else}<NoData />{/if}
				<h4>Sols</h4>
				{#if chosen.soils}<p>{chosen.soils}</p>{:else}<NoData />{/if}
			</section>
		{/key}
		<button class="back" bind:this={back} onclick={showAll}><Icon name="back" size={18} />Toute la France</button>
	{/if}
</div>

<style>
	.map {
		--glide: 1000ms cubic-bezier(0.3, 0.9, 0.25, 1);
		position: relative;
		display: grid;
		height: 380px;
		margin-inline: calc(-1 * var(--gutter));
		overflow: hidden;
	}
	.ground {
		position: absolute;
		inset: 0;
		mask-image: linear-gradient(transparent, #000 6%, #000 94%, transparent);
	}
	/* La carte s'efface sous les chiffres. */
	.chosen .ground {
		mask-image: linear-gradient(transparent, #000 6%, #000 94%, transparent), linear-gradient(90deg, #000 32%, transparent 51%);
		mask-composite: intersect;
	}
	svg {
		display: block;
		overflow: visible;
		transform-origin: 0 0;
		transition: transform var(--glide);
	}
	.land {
		fill: rgb(255 255 255 / 0.07);
		stroke: rgb(255 255 255 / 0.75);
		stroke-width: 1.1;
		vector-effect: non-scaling-stroke;
	}
	.region {
		fill: #fff;
		fill-rule: evenodd;
		cursor: pointer;
		transition: opacity var(--motion-slow);
	}
	.region:active {
		fill: var(--color-terracotta);
	}
	.other {
		opacity: 0.3;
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
		min-height: 44px;
		align-content: center;
		font: italic 700 14px/1.1 var(--font-ui);
		white-space: nowrap;
		text-shadow: 0 0 4px var(--ground), 0 0 4px var(--ground), 0 0 7px var(--ground);
		transition: transform var(--glide), opacity var(--motion-base);
	}
	.label b {
		font: 400 21px/1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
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
	.chosen .label {
		opacity: 0;
	}
	section {
		position: relative;
		align-self: center;
		justify-self: end;
		width: 47%;
		padding-right: var(--gutter);
		font-weight: 600;
		line-height: 1.28;
		animation: arrive var(--motion-slow) 180ms var(--motion-ease-out) both;
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateX(28px);
		}
	}
	h3 {
		font: 400 29px/1 var(--font-display);
		letter-spacing: -0.04em;
	}
	.score {
		margin-top: 6px;
		font: 400 clamp(48px, 16vw, 64px)/0.95 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	.none {
		margin-top: 8px;
	}
	h4 {
		margin-top: 16px;
		font: italic 400 20px/1.2 var(--font-accent);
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
		background: #fff;
		color: var(--color-wine);
		font-size: 14px;
		font-weight: 700;
	}
</style>
