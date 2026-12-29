<script lang="ts">
	import type { Recommendation } from '#lib/domain/recommendations.ts';
	import StepDots from '../StepDots.svelte';
	import RecommendationCard from './RecommendationCard.svelte';

	/** Une rangée de bouteilles : une à la fois, qu'on fait glisser de côté. Tout en bas, les pastilles disent qu'il y en a d'autres. */
	let { label, picks }: { label: string; picks: readonly Recommendation[] } = $props();
	let row: HTMLElement;
	let current = $state(0);
	const follow = () => (current = Math.round(row.scrollLeft / row.clientWidth));
	function show(index: number) {
		const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
		row.scrollTo({ left: index * row.clientWidth, behavior: isStill ? 'instant' : 'smooth' });
	}
</script>

<div class="shelf">
	<ul aria-label={label} bind:this={row} onscroll={follow}>
		{#each picks as pick (pick.wine.id)}<li><RecommendationCard {pick} /></li>{/each}
	</ul>
	{#if picks.length > 1}
		<nav aria-label="Bouteilles">
			<StepDots count={picks.length} {current} onselect={show} nameOf={(index) => `Bouteille ${index + 1} sur ${picks.length}`} />
		</nav>
	{/if}
</div>

<style>
	.shelf {
		display: flex;
		flex-direction: column;
		min-width: 0;
		/* Le bouton « + » dépasse de la barre : les pastilles se tiennent juste au-dessus. */
		padding: 2px 0 20px;
	}
	ul {
		flex: 1;
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	nav {
		margin-top: -22px;
		z-index: 1;
	}
	li {
		flex: 0 0 100%;
		display: grid;
		scroll-snap-align: start;
		scroll-snap-stop: always;
	}
</style>
