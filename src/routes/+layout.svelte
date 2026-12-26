<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import '../app.css';
	import type { LayoutProps } from './$types';
	import { toCssVariables } from '#lib/design/tokens.ts';
	import { flyBottlesFrom, measureBands, measureBottles, openBandFrom } from '#lib/components/bottle-flight.ts';
	import { warmUpGlassRenderer } from '#lib/glass/glass-renderer.ts';
	import ResumeBanner from '#lib/components/ResumeBanner.svelte';
	import RewardReveal from '#lib/components/RewardReveal.svelte';
	import TabBar from '#lib/components/TabBar.svelte';
	import { draftState } from '#lib/state/draft.svelte.ts';

	let { children }: LayoutProps = $props();

	const draftToResume = $derived(page.url.pathname.startsWith('/deguster') ? null : draftState.current);

	for (const [name, value] of Object.entries(toCssVariables())) {
		document.documentElement.style.setProperty(name, value);
	}

	onMount(() => {
		// Safari ne connaît pas encore requestIdleCallback.
		const timer = setTimeout(warmUpGlassRenderer, 400);
		return () => clearTimeout(timer);
	});

	/** Entre la collection et une fiche, la bouteille se déplace au lieu de réapparaître. */
	let bottlePositions = new Map<string, DOMRect>();
	let bandPositions = new Map<string, DOMRect>();
	onNavigate(() => {
		bottlePositions = measureBottles();
		bandPositions = measureBands();
	});
	afterNavigate(({ from }) => {
		if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		requestAnimationFrame(() => {
			openBandFrom(bandPositions);
			flyBottlesFrom(bottlePositions);
		});
	});
</script>

<main class={{ 'with-banner': draftToResume }}>{@render children()}</main>
{#if draftToResume}<ResumeBanner draft={draftToResume} />{/if}
<TabBar />
{#if !page.url.pathname.startsWith('/deguster')}<RewardReveal />{/if}

<style>
	main {
		position: relative;
		max-width: var(--page-width);
		min-height: 100dvh;
		margin-inline: auto;
		padding-bottom: var(--bottom-height);
	}
	/* Le bandeau flotte au-dessus du bouton central : les écrans lui laissent sa place. */
	.with-banner {
		--bottom-height: calc(var(--tab-bar-height) + 86px);
	}
</style>
