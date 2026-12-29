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
	import ResumeBubble from '#lib/components/ResumeBubble.svelte';
	import RewardReveal from '#lib/components/RewardReveal.svelte';
	import TabBar from '#lib/components/TabBar.svelte';
	import { computeRobeAppearance } from '#lib/domain/robe.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import { lastStepState } from '#lib/state/last-step.svelte.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';
	import { pathIn } from '#lib/paths.ts';

	let { children }: LayoutProps = $props();

	const isIn = (path: string) => pathIn(page.url).startsWith(path);
	/** Ce qui est en cours, quand on est ailleurs. La soirée, où d'autres attendent, passe devant. Un quiz ne se dérange pas. */
	const pending = $derived.by(() => {
		if (['/soiree', '/deguster', '/bienvenue', '/ressources/quiz/partie'].some(isIn)) return [];
		const draft = draftState.current;
		return [
			...(eveningState.current ? [{ href: lastStepState.resumeAt('/soiree'), label: 'Reprendre la soirée', color: '#B66A63' }] : []),
			...(draft
				? [
						{
							href: lastStepState.resumeAt('/deguster'),
							label: `Reprendre ma fiche de vin ${draft.color === 'red' ? 'rouge' : 'blanc'}`,
							color: computeRobeAppearance(draft.robe).colorHex
						}
					]
				: [])
		];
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
	afterNavigate(({ from, to }) => {
		if (to) lastStepState.visit(pathIn(to.url));
		if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		requestAnimationFrame(() => {
			openBandFrom(bandPositions);
			flyBottlesFrom(bottlePositions);
		});
	});
</script>

<main>{@render children()}</main>
{#if pending.length}<ResumeBubble items={pending} />{/if}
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
</style>
