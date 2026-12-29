<script lang="ts" module>
	/** On retrouve son budget en revenant d'une bouteille. */
	let lastSparkles: Sparkles = 0;
</script>

<script lang="ts">
	import { recommendationShelves, type Sparkles } from '#lib/domain/recommendations.ts';
	import BudgetIcon from '../BudgetIcon.svelte';
	import IconTabs from '../IconTabs.svelte';
	import NoData from '../NoData.svelte';
	import RecommendationShelf from './RecommendationShelf.svelte';

	/** Quatre budgets, du rat aux trois étincelles : on touche le dessin, on voit les bouteilles. */
	let sparkles = $state(lastSparkles);
	const shelf = $derived(recommendationShelves[sparkles]);
	$effect(() => {
		lastSparkles = sparkles;
	});
</script>

<section data-page>
	<h1 class="visually-hidden">Trouver une bouteille</h1>
	<IconTabs bind:value={sparkles} label="Budget" options={recommendationShelves.map(({ sparkles, budget }) => ({ id: sparkles, name: budget }))}>
		{#snippet icon(id)}<BudgetIcon sparkles={id} />{/snippet}
	</IconTabs>
	{#key sparkles}
		{#if shelf.picks.length}<RecommendationShelf label={shelf.budget} picks={shelf.picks} />
		{:else}<div class="empty"><NoData /></div>{/if}
	{/key}
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--bottom-height));
		padding: calc(66px + env(safe-area-inset-top)) var(--gutter) 0;
		scroll-snap-align: start;
	}
	.empty {
		flex: 1;
		display: grid;
		place-content: center;
		padding-bottom: 60px;
	}
</style>
