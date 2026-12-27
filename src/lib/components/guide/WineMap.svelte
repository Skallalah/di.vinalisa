<script lang="ts">
	import { onMount } from 'svelte';
	import { describeWine } from '#lib/domain/format.ts';
	import { bottleSize, frameCountry, frameRegion, pinsOf, placeBottles } from '#lib/domain/region-map.ts';
	import type { RegionName } from '#lib/domain/regions.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import { landPath, regionShapes } from '#lib/map/france.ts';
	import BottleStage from '../BottleStage.svelte';
	import { link } from '#lib/paths.ts';

	/**
	 * Mes bouteilles, debout là où elles sont nées. Avec une région, la carte part de la France et s'en approche.
	 * Remplit son parent.
	 */
	let {
		wines,
		region,
		label,
		isDark = false,
		size = bottleSize
	}: { wines: readonly Wine[]; region?: RegionName; label: string; isDark?: boolean; size?: { width: number; height: number } } = $props();

	let box = $state({ width: 0, height: 0 });
	let isClose = $state(false);
	const frame = $derived(region ? frameRegion(region, box) : frameCountry(box));
	const shown = $derived(isClose ? frame : frameCountry(box));
	const bottles = $derived(placeBottles(wines, frame, box.width, size));
	const pins = $derived(region ? pinsOf(region, frame) : []);
	const tasted = $derived(new Set(bottles.flatMap(({ anchor }) => (anchor ? [`${Math.round(anchor.x)}/${Math.round(anchor.y)}`] : []))));

	onMount(() => {
		// Deux images : la France doit avoir été dessinée une fois avant que la carte s'approche.
		requestAnimationFrame(() => requestAnimationFrame(() => (isClose = true)));
	});
</script>

<div class={['map', { dark: isDark, close: isClose }]} bind:clientWidth={box.width} bind:clientHeight={box.height}>
	{#if box.width}
		<svg width={box.width} height={box.height} aria-hidden="true">
			<g style:transform="translate({shown.x}px, {shown.y}px) scale({shown.scale})">
				<path class="land" d={landPath} />
				{#each regionShapes as { name, path } (name)}
					<path class={['region', { chosen: region ? name === region : wines.some((wine) => wine.region === name) }]} d={path} />
				{/each}
			</g>
			{#each pins as { name, x, y } (name)}
				{#if !tasted.has(`${Math.round(x)}/${Math.round(y)}`)}<circle class="pin" cx={x} cy={y} r="2.5" />{/if}
			{/each}
			{#each bottles as { wine, anchor, x, y } (wine.id)}
				{#if anchor}
					<path class="stem" d="M{anchor.x} {anchor.y}L{x} {y}" />
					<circle class="anchor" cx={anchor.x} cy={anchor.y} r="4.5" />
				{/if}
			{/each}
		</svg>
		<ul aria-label={label}>
			{#each bottles as { wine, x, y }, index (wine.id)}
				<li style:left="{x}px" style:top="{y}px" style:width="{size.width}px" style:height="{size.height}px" style:--delay="{(region ? 620 : 120) + index * 90}ms">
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
		--land: rgb(255 255 255 / 0.5);
		--line: rgb(60 25 15 / 0.34);
		--vine: rgb(60 25 15 / 0.11);
		--chosen: rgb(101 27 27 / 0.32);
		--mark: var(--color-wine);
		--pin: #fff;
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.dark {
		--land: rgb(255 255 255 / 0.07);
		--line: rgb(255 255 255 / 0.4);
		--vine: rgb(255 255 255 / 0.11);
		--chosen: rgb(255 255 255 / 0.3);
		--mark: #fff;
		--pin: transparent;
	}
	/* La terre se fond en haut et en bas : aucune arête franche sur le dégradé. */
	svg {
		position: absolute;
		inset: 0;
		mask-image: linear-gradient(transparent, #000 12%, #000 84%, transparent);
	}
	g {
		transform-origin: 0 0;
		transition: transform 1100ms cubic-bezier(0.55, 0.05, 0.15, 1);
	}
	.land {
		fill: var(--land);
		stroke: var(--line);
		vector-effect: non-scaling-stroke;
	}
	.region {
		fill: var(--vine);
		fill-rule: evenodd;
	}
	.chosen {
		fill: var(--chosen);
	}
	circle,
	.stem {
		opacity: 0;
		transition: opacity var(--motion-slow) 800ms;
	}
	.close :is(circle, .stem) {
		opacity: 1;
	}
	.pin {
		fill: var(--pin);
		stroke: var(--mark);
		stroke-width: 1.2;
	}
	.anchor {
		fill: var(--mark);
	}
	.stem {
		stroke: var(--mark);
		stroke-width: 1.5;
	}
	li {
		position: absolute;
		transform: translate(-50%, -100%);
	}
	a {
		position: absolute;
		inset: 0;
		animation: land var(--motion-slow) var(--delay) var(--motion-spring) backwards;
	}
	a > div {
		position: absolute;
		inset: 0 auto 0 50%;
		height: 100%;
		transform: translateX(-50%);
		transition: scale var(--motion-base) var(--motion-ease-out);
		transform-origin: 50% 100%;
	}
	a:active > div {
		scale: 1.12;
	}
	@keyframes land {
		from {
			opacity: 0;
			transform: translateY(-46px);
		}
	}
</style>
