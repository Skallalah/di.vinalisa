<script lang="ts">
	import { onMount } from 'svelte';

	/** Une molette d'années : celle du centre est choisie. Avec `onclear`, toucher l'année choisie la retire. */
	let {
		years,
		value,
		onchange,
		onclear
	}: { years: readonly number[]; value: number | null; onchange: (year: number) => void; onclear?: () => void } = $props();

	const cell = 92;
	let wheel: HTMLElement;
	let centred = $state(0);
	let settle: ReturnType<typeof setTimeout> | undefined;
	let isReady = false;
	/** Vrai pendant que la molette rejoint seule l'année touchée. */
	let isTravelling = false;

	onMount(() => {
		// Sans pari, la molette attend sur une année récente sans la choisir.
		centred = value ? years.indexOf(value) : years.length - 4;
		wheel.scrollLeft = centred * cell;
		requestAnimationFrame(() => requestAnimationFrame(() => (isReady = true)));
		return () => clearTimeout(settle);
	});
	function follow() {
		centred = Math.max(0, Math.min(years.length - 1, Math.round(wheel.scrollLeft / cell)));
		clearTimeout(settle);
		if (isReady && !isTravelling) settle = setTimeout(() => onchange(years[centred]), 140);
	}
	/** Le doigt reprend la main. */
	const takeOver = () => (isTravelling = false);
	function choose(index: number) {
		clearTimeout(settle);
		if (onclear && years[index] === value) return onclear();
		isTravelling = true;
		onchange(years[index]);
		wheel.scrollTo({ left: index * cell, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	}
</script>

<div class={['frame', { chosen: value !== null }]}>
	<div class="wheel" role="group" aria-label="Millésime" style:--cell="{cell}px" bind:this={wheel} onscroll={follow} onpointerdown={takeOver} onwheel={takeOver}>
		{#each years as year, index (year)}
			<button
				type="button"
				aria-pressed={year === value}
				style:--away={Math.min(3, Math.abs(index - centred))}
				onclick={() => choose(index)}>{year}</button
			>
		{/each}
	</div>
</div>

<style>
	.frame {
		position: relative;
		margin-inline: calc(-1 * var(--gutter));
	}
	.frame::before {
		content: '';
		position: absolute;
		inset: 0 calc(50% - 50px);
		transform: skewX(-8deg);
		border-radius: 8px;
		border: 2px dashed var(--wheel-rule, rgb(255 255 255 / 0.4));
		transition: background var(--motion-base);
	}
	.chosen::before {
		border-color: transparent;
		background: var(--wheel-ground, #fff);
	}
	.wheel {
		position: relative;
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		padding-inline: calc(50% - var(--cell) / 2);
		mask-image: linear-gradient(90deg, transparent, #000 30%, #000 70%, transparent);
	}
	button {
		flex: 0 0 var(--cell);
		height: 66px;
		scroll-snap-align: center;
		font: 400 38px/1 var(--font-display);
		letter-spacing: -0.04em;
		font-variant-numeric: lining-nums;
		scale: calc(1 - var(--away) * 0.16);
		opacity: calc(1 - var(--away) * 0.24);
		transition:
			scale var(--motion-fast),
			opacity var(--motion-fast);
	}
	button[aria-pressed='true'] {
		color: var(--wheel-ink, var(--color-wine));
	}
</style>
