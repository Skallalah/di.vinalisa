<script lang="ts">
	import { onMount } from 'svelte';

	/** Une molette d'années : celle du centre est le pari. */
	let { years, value, onchange }: { years: readonly number[]; value: number | null; onchange: (year: number) => void } = $props();

	const cell = 132;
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
		isTravelling = true;
		onchange(years[index]);
		wheel.scrollTo({ left: index * cell, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	}
</script>

<div class={['frame', { chosen: value !== null }]}>
	<div class="wheel" role="group" aria-label="Millésime" style:--cell="{cell}px" bind:this={wheel} onscroll={follow} onpointerdown={takeOver} onwheel={takeOver}>
		{#each years as year, index (year)}
			<button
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
	/* La case du pari : deux filets tant que rien n'est choisi, un bloc bordeaux coché ensuite. */
	.frame::before {
		content: '';
		position: absolute;
		inset: 0 calc(50% - 70px);
		background: var(--grey-2);
		clip-path: polygon(16px 0, 100% 0, calc(100% - 16px) 100%, 0 100%);
		transition: background-color var(--motion-base);
	}
	.chosen::before {
		background: var(--color-wine);
	}
	.chosen::after {
		content: '';
		position: absolute;
		top: 8px;
		left: calc(50% + 46px);
		width: 13px;
		height: 7px;
		border: solid #fff;
		border-width: 0 0 2.5px 2.5px;
		rotate: -45deg;
		pointer-events: none;
	}
	.wheel {
		position: relative;
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		padding-inline: calc(50% - var(--cell) / 2);
		mask-image: linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent);
	}
	button {
		flex: 0 0 var(--cell);
		height: 86px;
		scroll-snap-align: center;
		font: 400 52px/1 var(--font-display);
		letter-spacing: -0.04em;
		font-variant-numeric: lining-nums tabular-nums;
		scale: calc(1 - var(--away) * 0.2);
		opacity: calc(1 - var(--away) * 0.2);
		transition:
			scale var(--motion-fast),
			opacity var(--motion-fast);
	}
	button:focus-visible {
		outline-color: #fff;
		outline-offset: -6px;
	}
</style>
