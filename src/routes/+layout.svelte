<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import '../app.css';
	import type { LayoutProps } from './$types';
	import { toCssVariables } from '#lib/design/tokens.ts';
	import { flyBottlesFrom, measureBottles } from '#lib/components/bottle-flight.ts';
	import { warmUpGlassRenderer } from '#lib/glass/glass-renderer.ts';
	import ResumeBanner from '#lib/components/ResumeBanner.svelte';
	import TabBar from '#lib/components/TabBar.svelte';

	let { children }: LayoutProps = $props();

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
	onNavigate(() => {
		bottlePositions = measureBottles();
	});
	afterNavigate(({ from }) => {
		if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		requestAnimationFrame(() => flyBottlesFrom(bottlePositions));
	});
</script>

<main>{@render children()}</main>
<ResumeBanner />
<TabBar />

<style>
	main {
		position: relative;
		max-width: var(--page-width);
		min-height: 100dvh;
		margin-inline: auto;
		padding-bottom: var(--tab-bar-height);
	}
</style>
