<script lang="ts">
	import { onMount } from 'svelte';
	import { palateAxes, type Palate } from '#lib/domain/palate.ts';
	import { nearestAxis, outline, pointAt, radiusOf, valueAt } from '#lib/domain/palate-shape.ts';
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
	// Hors de la réactivité : l'animation les change à chaque image, sans relancer l'effet qui la démarre.
	let radii: number[] = [];
	let tips = $state.raw<{ x: number; y: number }[]>([]);
	let energy = 0;
	let time = 0;
	let path = $state('');
	let speeds: number[] = [];
	let frame = 0;
	let previous = 0;
	let isStill = false;
	let draggedAxis: number | undefined;

	function draw() {
		tips = radii.map((radius, index) => pointAt(index, radii.length, radius * 100));
		path = outline(
			radii,
			(angle) => energy * (Math.sin(angle * 5 + time * 9) + 0.6 * Math.sin(angle * 3 - time * 7)),
			100
		);
	}
	/** Chaque branche est un ressort un peu lâche ; sa vitesse fait onduler tout le bord. */
	function tick(now: number) {
		frame = 0;
		const elapsed = Math.min(previous ? (now - previous) / 1000 : 1 / 60, 0.033);
		previous = now;
		time += elapsed;
		let agitation = 0;
		radii = radii.map((radius, index) => {
			speeds[index] += ((targets[index] - radius) * 210 - speeds[index] * 13) * elapsed;
			agitation += Math.abs(speeds[index]);
			return radius + speeds[index] * elapsed;
		});
		energy += (Math.min(agitation * 0.012, 0.035) - energy) * Math.min(1, elapsed * 7);
		draw();
		const isSettled = agitation < 0.004 && energy < 0.0006;
		if (isSettled) previous = 0;
		else frame = requestAnimationFrame(tick);
	}

	$effect(() => {
		const goal = targets;
		if (isStill || radii.length !== goal.length) {
			radii = isStill ? [...goal] : goal.map(() => 0.2);
			speeds = goal.map(() => 0);
			draw();
		}
		if (!isStill && !frame) frame = requestAnimationFrame(tick);
	});
	onMount(() => () => cancelAnimationFrame(frame));
	$effect.pre(() => {
		isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
	});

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

<!-- Les curseurs voisins portent les valeurs : la goutte est purement visuelle. -->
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
			<stop offset="0" stop-color="color-mix(in oklab, {colorHex}, #000 {color === 'red' ? 52 : 16}%)" />
			<stop offset="0.45" stop-color="color-mix(in oklab, {colorHex}, #000 {color === 'red' ? 26 : 6}%)" />
			<stop offset="1" stop-color="color-mix(in oklab, {colorHex}, #fff {color === 'red' ? 14 : 8}%)" />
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
		<path d={path} fill="none" stroke="#fff" stroke-opacity="0.5" stroke-width="3" />
		<path d={path} fill="none" stroke="#000" stroke-opacity="0.16" stroke-width="1.2" />
	</g>
	{#if onchange}
		{#each axes as axis, index (axis.key)}
			<circle class={['handle', { active: active === axis.key }]} cx={tips[index]?.x} cy={tips[index]?.y} r="6.5" />
		{/each}
	{/if}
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
	.handle {
		fill: #fff;
		stroke: rgb(0 0 0 / 0.35);
		stroke-width: 0.8;
		transition: r var(--motion-base) var(--motion-spring);
	}
	.handle.active {
		r: 9.5px;
		fill: var(--color-wine);
		stroke: #fff;
		stroke-width: 3;
	}
</style>
