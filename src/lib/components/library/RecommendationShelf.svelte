<script lang="ts">
	import type { Recommendation } from '#lib/domain/recommendations.ts';
	import StepDots from '../StepDots.svelte';
	import RecommendationCard from './RecommendationCard.svelte';

	/** Une rangée de bouteilles : une à la fois, qu'on fait glisser de côté. Les ronds, sous la bouteille, disent qu'il y en a d'autres. */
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
		/* Le nom, puis la bouteille : elle prend la hauteur qui reste, ses ronds tiennent toujours à l'écran. */
		--name-height: 64px;
		--bottle-height: clamp(280px, 100svh - var(--bottom-height) - 268px - env(safe-area-inset-top), 540px);
		--bottle-width: 42%;
		position: relative;
		margin-inline: calc(-1 * var(--gutter));
	}
	ul {
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	li {
		flex: 0 0 100%;
		scroll-snap-align: start;
		scroll-snap-stop: always;
	}
	nav {
		position: absolute;
		top: calc(var(--name-height) + var(--bottle-height) + 6px);
		left: var(--gutter);
		width: calc((100% - 2 * var(--gutter)) * 0.42);
	}
</style>
