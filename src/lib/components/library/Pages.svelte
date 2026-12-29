<script lang="ts">
	import type { Snippet } from 'svelte';
	import BackButton from '../BackButton.svelte';
	import StepDots from '../StepDots.svelte';

	/**
	 * Des pages à faire défiler, une idée par écran. Le défilement s'aimante sur chacune ; une page plus haute
	 * que l'écran se lit librement. Les ronds de droite disent où l'on est, et y mènent.
	 * Là où des pages ont leur propre parcours (`data-own-path`), les ronds s'effacent.
	 * Chaque page porte `data-page` (voir Page.svelte), et `data-active` quand on la lit.
	 */
	let { back, backLabel, children }: { back: string; backLabel: string; children: Snippet } = $props();

	let root: HTMLElement;
	let count = $state(0);
	let current = $state(0);
	let hasOwnPath = $state(false);
	const pages = () => [...root.querySelectorAll<HTMLElement>('[data-page]')];

	function follow() {
		const all = pages();
		const reached = all.findLastIndex((page) => page.getBoundingClientRect().top <= innerHeight * 0.45);
		count = all.length;
		current = Math.max(0, reached);
		hasOwnPath = !!all[current]?.closest('[data-own-path]');
		all.forEach((page, index) => page.toggleAttribute('data-active', index === current));
	}
	function show(index: number) {
		const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
		pages()[index].scrollIntoView({ behavior: isStill ? 'instant' : 'smooth', block: 'start' });
	}
	$effect(() => {
		document.documentElement.classList.add('paged');
		follow();
		return () => document.documentElement.classList.remove('paged');
	});
</script>

<svelte:window onscroll={follow} onresize={follow} />

<div class="pages" bind:this={root}>
	<div class="back"><BackButton href={back} label={backLabel} /></div>
	{@render children()}
	{#if count > 1}
		<nav aria-label="Pages" class={{ hidden: hasOwnPath }}>
			<StepDots {count} {current} isVertical onselect={show} nameOf={(index) => `Page ${index + 1} sur ${count}`} />
		</nav>
	{/if}
</div>

<style>
	:global(html.paged) {
		scroll-snap-type: y mandatory;
	}
	.back {
		position: fixed;
		z-index: 6;
		top: calc(14px + env(safe-area-inset-top));
		margin-left: calc(var(--gutter) - 10px);
	}
	nav {
		position: fixed;
		z-index: 5;
		top: calc((100svh - var(--bottom-height)) / 2);
		left: 50%;
		margin-left: calc(min(100vw, var(--page-width)) / 2 - 24px);
		translate: 0 -50%;
		transition: opacity var(--motion-base), visibility var(--motion-base);
	}
	.hidden {
		visibility: hidden;
		opacity: 0;
	}
</style>
