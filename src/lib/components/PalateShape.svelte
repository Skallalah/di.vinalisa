<script lang="ts">
	import { onMount } from 'svelte';
	import { palateAxes, type Palate } from '#lib/domain/palate.ts';
	import { nearestAxis, outline, pointAt, radiusOf, valueAt } from '#lib/domain/palate-shape.ts';
	import { createSprings } from '#lib/springs.ts';
	import type { WineColor } from '#lib/domain/wine.ts';

	/**
	 * Le profil du vin en bouche : une goutte étirée par ses sensations.
	 * Sans `onchange`, elle est seulement montrée.
	 */
	let {
		color,
		palate,
		colorHex,
		active,
		onchange
	}: {
		color: WineColor;
		palate: Palate;
		colorHex: string;
		active?: keyof Palate;
		onchange?: (patch: Partial<Palate>, key: keyof Palate) => void;
	} = $props();

	const uid = $props.id();
	const axes = $derived(palateAxes(color));
	const targets = $derived(axes.map((axis) => radiusOf(palate[axis.key])));

	let svg: SVGSVGElement;
	let tips = $state.raw<{ x: number; y: number }[]>([]);
	let path = $state('');
	let draggedAxis: number | undefined;

	const springs = createSprings((radii, energy, time) => {
		tips = radii.map((radius, index) => pointAt(index, radii.length, radius * 100));
		path = outline(
			radii,
			(angle) => energy * (Math.sin(angle * 5 + time * 9) + 0.6 * Math.sin(angle * 3 - time * 7)),
			100
		);
	}, 0.2);
	$effect(() => springs.aim(targets));
	onMount(() => springs.stop);

	function locate(event: PointerEvent) {
		const box = svg.getBoundingClientRect();
		const half = box.width / 2;
		return { x: ((event.clientX - box.left) / half - 1) * 1.1, y: ((event.clientY - box.top) / half - 1) * 1.1 };
	}
	function pull(event: PointerEvent) {
		if (draggedAxis === undefined) return;
		const { x, y } = locate(event);
		const { key } = axes[draggedAxis];
		onchange?.({ [key]: valueAt(x, y, draggedAxis, axes.length) }, key);
	}
	function grab(event: PointerEvent) {
		if (!onchange) return;
		const { x, y } = locate(event);
		draggedAxis = nearestAxis(x, y, axes.length);
		svg.setPointerCapture(event.pointerId);
		pull(event);
	}
</script>

<!-- Les mots autour portent les valeurs : la goutte est purement visuelle. -->
<svg
	bind:this={svg}
	class={{ interactive: onchange }}
	viewBox="-110 -110 220 220"
	aria-hidden="true"
	data-palate-shape
	onpointerdown={grab}
	onpointermove={pull}
	onpointerup={() => (draggedAxis = undefined)}
	onpointercancel={() => (draggedAxis = undefined)}
>
	<defs>
		<radialGradient id="{uid}-body" gradientUnits="userSpaceOnUse" cx="6" cy="14" r="100">
			<stop offset="0" stop-color="color-mix(in oklab, {colorHex}, #000 {color === 'red' ? 34 : 16}%)" />
			<stop offset="0.45" stop-color="color-mix(in oklab, {colorHex}, {color === 'red' ? '#fff 8%' : '#000 6%'})" />
			<stop offset="1" stop-color="color-mix(in oklab, {colorHex}, #fff {color === 'red' ? 38 : 8}%)" />
		</radialGradient>
		<radialGradient id="{uid}-shine">
			<stop offset="0" stop-color="#fff" stop-opacity="0.75" />
			<stop offset="1" stop-color="#fff" stop-opacity="0" />
		</radialGradient>
		<radialGradient id="{uid}-shade">
			<stop offset="0" stop-color={colorHex} stop-opacity="0.5" />
			<stop offset="1" stop-color={colorHex} stop-opacity="0" />
		</radialGradient>
		<clipPath id="{uid}-clip"><path d={path} /></clipPath>
	</defs>
	{#each [1, 3, 5] as level (level)}
		<circle class="ring" r={radiusOf(level) * 100} />
	{/each}
	<ellipse cx="10" cy="20" rx="104" ry="96" fill="url(#{uid}-shade)" />
	<path d={path} fill="url(#{uid}-body)" />
	<g clip-path="url(#{uid}-clip)">
		<!-- La lumière traverse la goutte : reflet en haut à gauche, lueur opposée. -->
		<ellipse cx="34" cy="46" rx="62" ry="40" fill="url(#{uid}-shine)" opacity="0.32" transform="rotate(-28 34 46)" />
		<ellipse cx="-24" cy="-30" rx="26" ry="13" fill="url(#{uid}-shine)" transform="rotate(-36 -24 -30)" />
		<path d={path} fill="none" stroke="#fff" stroke-opacity="0.75" stroke-width="3" />
		<path d={path} fill="none" stroke="#000" stroke-opacity="0.16" stroke-width="1.2" />
	</g>
	<!-- Chaque rond porte sa note : on la lit en le plaçant. -->
	{#each axes as axis, index (axis.key)}
		{#if tips[index]}
			<g class={['handle', { active: active === axis.key }]} transform="translate({tips[index].x} {tips[index].y})">
				<circle r="10" />
				<text dy="0.35em">{palate[axis.key]}</text>
			</g>
		{/if}
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.interactive {
		cursor: grab;
		touch-action: none;
	}
	.ring {
		fill: none;
		stroke: rgb(0 0 0 / 0.13);
		stroke-width: 0.7;
		stroke-dasharray: 1 4;
		stroke-linecap: round;
	}
	.handle circle {
		fill: #fff;
		filter: drop-shadow(0 1.5px 2.5px rgb(60 20 15 / 0.35));
		transition: r var(--motion-base) var(--motion-spring);
	}
	.handle text {
		font: 700 12px var(--font-ui);
		font-variant-numeric: lining-nums;
		text-anchor: middle;
		fill: var(--color-wine);
	}
	.active circle {
		r: 14px;
		fill: var(--color-wine);
	}
	.active text {
		font-size: 17px;
		fill: #fff;
	}
</style>
