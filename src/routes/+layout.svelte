<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import '../app.css';
	import type { LayoutProps } from './$types';
	import { toCssVariables } from '#lib/design/tokens.ts';
	import { flyBottlesFrom, measureBands, measureBottles, openBandFrom } from '#lib/components/bottle-flight.ts';
	import { warmUpGlassRenderer } from '#lib/glass/glass-renderer.ts';
	import EveningClock from '#lib/components/evening/EveningClock.svelte';
	import ResumeBanner from '#lib/components/ResumeBanner.svelte';
	import RewardReveal from '#lib/components/RewardReveal.svelte';
	import TabBar from '#lib/components/TabBar.svelte';
	import { computeRobeAppearance } from '#lib/domain/robe.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';
	import { pathIn } from '#lib/paths.ts';

	let { children }: LayoutProps = $props();

	const isIn = (path: string) => pathIn(page.url).startsWith(path);
	/** Une seule chose à reprendre à la fois : la soirée, où d'autres attendent, passe avant la fiche. */
	const banner = $derived.by(() => {
		if (isIn('/soiree') || isIn('/deguster') || isIn('/bienvenue')) return undefined;
		if (eveningState.current) return { href: '/soiree', label: 'Reprendre la soirée', color: '#B66A63' };
		const draft = draftState.current;
		if (!draft) return undefined;
		const color = draft.color === 'red' ? 'rouge' : 'blanc';
		return { href: '/deguster/robe', label: `Reprendre ma fiche de vin ${color}`, color: computeRobeAppearance(draft.robe).colorHex };
	});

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

<main class={{ 'with-banner': banner }}>{@render children()}</main>
{#if banner}<ResumeBanner {...banner} />{/if}
{#if !isIn('/bienvenue')}<TabBar />{/if}
<EveningClock />
{#if !isIn('/deguster') && !isIn('/soiree') && !isIn('/bienvenue')}<RewardReveal />{/if}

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
