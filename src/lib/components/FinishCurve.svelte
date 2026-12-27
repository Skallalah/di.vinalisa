<script lang="ts">
	import { onMount } from 'svelte';
	import {
		finishLength, finishSeconds, intensityAt, maxIntensity, nearestSecond, smoothPath, type Finish
	} from '#lib/domain/finish.ts';
	import { createSprings } from '#lib/springs.ts';

	/**
	 * L'intensité du vin en bouche au fil des secondes. Remplit son parent.
	 * Avec `onchange`, chaque cercle se déplace en hauteur ; sinon, la courbe est seulement montrée.
	 */
	let {
		finish,
		colorHex,
		onchange
	}: { finish: Finish; colorHex: string; onchange?: (finish: Finish) => void } = $props();

	const uid = $props.id();
	const margin = { top: 26, right: 26, bottom: 34, left: 26 };
	let box = $state({ width: 350, height: 300 });
	const plot = $derived({
		width: Math.max(1, box.width - margin.left - margin.right),
		height: Math.max(1, box.height - margin.top - margin.bottom)
	});
	const xOf = (index: number) => margin.left + (index / (finishSeconds.length - 1)) * plot.width;
	const seconds = $derived(finishLength(finish));
	const endX = $derived(margin.left + (seconds / finishSeconds.at(-1)!) * plot.width);

	let shown = $state.raw({ values: [] as readonly number[], energy: 0, time: 0 });
	const springs = createSprings((values, energy, time) => (shown = { values, energy, time }), 0);
	$effect(() => springs.aim(finish.map((intensity) => intensity / maxIntensity)));
	onMount(() => springs.stop);

	const points = $derived(
		shown.values.map((value, index) => ({ x: xOf(index), y: margin.top + (1 - value) * plot.height }))
	);
	/** Entre les cercles, la surface clapote tant qu'elle n'est pas calmée. */
	const surface = $derived.by(() => {
		if (points.length < 2) return '';
		const swell = shown.energy * plot.height * 0.9;
		const dense = points.flatMap((point, index) => {
			const next = points[index + 1];
			if (!next) return [point];
			const wave = Math.sin(index * 2.1 + shown.time * 11) * swell;
			return swell < 0.4 ? [point] : [point, { x: (point.x + next.x) / 2, y: (point.y + next.y) / 2 + wave }];
		});
		return smoothPath(dense);
	});
	const bottom = $derived(margin.top + plot.height);
	const area = $derived(surface && `${surface}L${xOf(finishSeconds.length - 1)} ${bottom}L${margin.left} ${bottom}Z`);

	let container: HTMLElement;
	let active = $state<number>();
	let isDragging = false;

	function pull(event: PointerEvent) {
		if (!isDragging || active === undefined) return;
		const y = event.clientY - container.getBoundingClientRect().top - margin.top;
		change(active, intensityAt(y, plot.height));
	}
	function grab(event: PointerEvent) {
		if (!onchange) return;
		active = nearestSecond(event.clientX - container.getBoundingClientRect().left - margin.left, plot.width);
		isDragging = true;
		container.setPointerCapture(event.pointerId);
		pull(event);
	}
	function change(index: number, intensity: number) {
		if (finish[index] !== intensity) onchange?.(finish.with(index, intensity));
	}
</script>

<div
	class={['curve', { interactive: onchange }]}
	role="presentation"
	data-finish-curve
	bind:this={container}
	bind:clientWidth={box.width}
	bind:clientHeight={box.height}
	onpointerdown={grab}
	onpointermove={pull}
	onpointerup={() => (isDragging = false)}
	onpointercancel={() => (isDragging = false)}
>
	<svg viewBox="0 0 {box.width} {box.height}" aria-hidden="true">
		<defs>
			<linearGradient id="{uid}-wine" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="color-mix(in oklab, {colorHex}, #fff 42%)" />
				<stop offset="0.55" stop-color="color-mix(in oklab, {colorHex}, #fff 20%)" />
				<stop offset="1" stop-color="color-mix(in oklab, {colorHex}, #000 6%)" />
			</linearGradient>
			<!-- Le vin s'estompe là où la sensation s'arrête. -->
			<linearGradient id="{uid}-fade" gradientUnits="userSpaceOnUse" x1={margin.left} x2={xOf(finishSeconds.length - 1)}>
				<stop offset="0" stop-color="#fff" />
				<stop offset={Math.max(0.02, seconds / 12 - 0.06)} stop-color="#fff" />
				<stop offset={Math.min(1, seconds / 12 + 0.1)} stop-color="#fff" stop-opacity={seconds >= 12 ? 1 : 0.28} />
			</linearGradient>
			<mask id="{uid}-mask"><rect width={box.width} height={box.height} fill="url(#{uid}-fade)" /></mask>
			<clipPath id="{uid}-clip"><path d={area} /></clipPath>
		</defs>
		{#each finishSeconds as second, index (second)}
			<line class="rail" x1={xOf(index)} x2={xOf(index)} y1={margin.top} y2={bottom} />
			<text x={xOf(index)} y={bottom + 25} class={{ strong: second <= seconds }}>{second}</text>
		{/each}
		<g mask="url(#{uid}-mask)">
			<path d={area} fill="url(#{uid}-wine)" />
			<g clip-path="url(#{uid}-clip)">
				<path d={surface} class="gleam" />
				<path d={surface} class="rim" />
			</g>
		</g>
		{#if seconds > 0}
			<line class="end" x1={endX} x2={endX} y1={margin.top - 10} y2={bottom} />
		{/if}
		{#if onchange}
			{#each points as point, index (index)}
				<circle class={['handle', { active: index === active }]} cx={point.x} cy={point.y} r="12" />
			{/each}
		{/if}
	</svg>
	{#if onchange}
		{#each finishSeconds as second, index (second)}
			<input
				class="visually-hidden"
				type="range"
				min="0"
				max={maxIntensity}
				value={finish[index]}
				aria-label="Intensité à {second} secondes"
				aria-valuetext="{finish[index]} sur {maxIntensity}"
				onfocus={() => (active = index)}
				oninput={(event) => change(index, Number(event.currentTarget.value))}
			/>
		{/each}
	{/if}
</div>

<style>
	.curve {
		position: absolute;
		inset: 0;
	}
	.interactive {
		cursor: grab;
		touch-action: none;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.rail {
		stroke: var(--rule);
		stroke-width: 1.5;
		stroke-dasharray: 0.1 7;
		stroke-linecap: round;
	}
	text {
		font: 600 15px var(--font-ui);
		text-anchor: middle;
		fill: var(--text-soft);
	}
	text.strong {
		font-weight: 800;
		fill: currentColor;
	}
	.gleam,
	.rim {
		fill: none;
		stroke: #fff;
	}
	.gleam {
		stroke-width: 34;
		stroke-opacity: 0.09;
	}
	.rim {
		stroke-width: 5;
		stroke-opacity: 0.45;
	}
	.end {
		stroke: currentColor;
		stroke-width: 1.5;
	}
	.handle {
		fill: #fff;
		stroke: rgb(0 0 0 / 0.3);
		stroke-width: 1;
		filter: drop-shadow(0 3px 5px rgb(60 20 15 / 0.35));
		transition: r var(--motion-base) var(--motion-spring);
	}
	.handle.active {
		r: 16px;
		fill: var(--on-accent);
		stroke: var(--accent);
		stroke-width: 4;
	}
</style>
