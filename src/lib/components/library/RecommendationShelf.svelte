<script lang="ts">
	import type { PriceTier, Recommendation } from '#lib/domain/recommendations.ts';
	import RecommendationCard from './RecommendationCard.svelte';

	/** Une étagère : une gamme de prix, ses fiches à faire défiler. */
	let { tier, title, budget, picks }: { tier: PriceTier; title: string; budget: string; picks: readonly Recommendation[] } = $props();
</script>

<section>
	<h2>{title}<em>{budget}</em></h2>
	<ul aria-label={title}>
		{#each picks as pick (pick.wine.id)}<li><RecommendationCard {pick} {tier} /></li>{/each}
	</ul>
</section>

<style>
	section {
		margin: 6px calc(-1 * var(--gutter)) 26px;
	}
	h2 {
		padding-inline: var(--gutter);
		font: italic 800 clamp(25px, 7.200vw, 32px)/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	em {
		display: block;
		margin-top: 3px;
		font: italic 400 23px/1.1 var(--font-accent);
		letter-spacing: 0;
		text-transform: none;
	}
	ul {
		display: flex;
		gap: 14px;
		margin-top: 16px;
		padding-inline: var(--gutter);
		overflow-x: auto;
		scroll-padding-inline: var(--gutter);
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	li {
		flex: 0 0 300px;
		scroll-snap-align: start;
	}
</style>
