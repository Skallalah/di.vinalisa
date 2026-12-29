<script lang="ts" module>
	/** On retrouve son budget en revenant d'une bouteille. */
	let lastSparkles: Sparkles = 0;
</script>

<script lang="ts">
	import { recommendationShelves, type Sparkles } from '#lib/domain/recommendations.ts';
	import BudgetIcon from '../BudgetIcon.svelte';
	import IconTabs from '../IconTabs.svelte';
	import NoData from '../NoData.svelte';
	import PlainHeader from '../PlainHeader.svelte';
	import RecommendationShelf from './RecommendationShelf.svelte';

	/** Quatre budgets, du rat aux trois étincelles : on touche le dessin, on voit les bouteilles sur leur bandeau. Tout tient sur un écran. */
	let sparkles = $state(lastSparkles);
	const shelf = $derived(recommendationShelves[sparkles]);
	$effect(() => {
		lastSparkles = sparkles;
	});
</script>

<section>
	<PlainHeader title="Trouver" lead="une bouteille" back="/ressources/rubrique/boire" backLabel="Retour à Boire" isIndex isInline />
	<IconTabs bind:value={sparkles} label="Budget" options={recommendationShelves.map(({ sparkles, budget }) => ({ id: sparkles, name: budget }))}>
		{#snippet icon(id)}<BudgetIcon sparkles={id} />{/snippet}
	</IconTabs>
	<div class="stage">
		{#key sparkles}
			{#if shelf.picks.length}<RecommendationShelf label={shelf.budget} picks={shelf.picks} />
			{:else}<div class="empty"><NoData /></div>{/if}
		{/key}
	</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--bottom-height));
	}
	section > :global(header.inline) {
		min-height: calc(clamp(84px, 13svh, 104px) + env(safe-area-inset-top));
	}
	/* Le bandeau incliné de « Boire », en plus grand : la bouteille y est chez elle. */
	.stage {
		flex: 1;
		display: grid;
		margin-top: 2px;
		padding-top: 22px;
		background: color-mix(in srgb, var(--ground), #000 11%);
		clip-path: polygon(0 20px, 100% 0, 100% 100%, 0 100%);
	}
	.empty {
		display: grid;
		place-content: center;
		padding-bottom: 40px;
	}
</style>
