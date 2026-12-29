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
	<h1>Trouver une bouteille</h1>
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
		padding: env(safe-area-inset-top) var(--gutter) 0;
		scroll-snap-align: start;
	}
	/* Sur la ligne du bouton retour, comme le titre d'une rubrique. */
	h1 {
		display: grid;
		align-items: center;
		height: 74px;
		padding-left: 50px;
		font-size: min(34px, (min(100vw, var(--page-width)) - 50px - 2 * var(--gutter)) / 8.7);
		line-height: 1;
		letter-spacing: -0.035em;
		white-space: nowrap;
	}
	.empty {
		flex: 1;
		display: grid;
		place-content: center;
		padding-bottom: 60px;
	}
</style>
