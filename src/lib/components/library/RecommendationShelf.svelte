<script lang="ts">
	import type { PriceTier, Recommendation } from '#lib/domain/recommendations.ts';
	import Icon from '../Icon.svelte';
	import RecommendationCard from './RecommendationCard.svelte';

	/** Une gamme de prix sur sa page : une bouteille à la fois, qu'on fait glisser de côté. */
	let { tier, title, budget, picks }: { tier: PriceTier; title: string; budget: string; picks: readonly Recommendation[] } = $props();
	let row: HTMLElement;
	let current = $state(0);
	const follow = () => (current = Math.round(row.scrollLeft / row.clientWidth));
	function next() {
		const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
		row.scrollTo({ left: ((current + 1) % picks.length) * row.clientWidth, behavior: isStill ? 'instant' : 'smooth' });
	}
</script>

<div class="shelf">
	<header><h2>{title}</h2><p>{budget}</p></header>
	<!-- Au-dessus de la bouteille : en bas, le « + » de la barre le couvrirait sur un petit téléphone. -->
	{#if picks.length > 1}
		<button onclick={next}>
			<span class="ticks" aria-hidden="true">{#each picks as { wine }, index (wine.id)}<i class={{ on: index === current }}></i>{/each}</span>
			<span class="visually-hidden">Bouteille {current + 1} sur {picks.length}, voir la suivante</span>
			<Icon name="next" />
		</button>
	{/if}
	<ul aria-label={title} bind:this={row} onscroll={follow}>
		{#each picks as pick (pick.wine.id)}<li><RecommendationCard {pick} {tier} /></li>{/each}
	</ul>
</div>

<style>
	.shelf {
		display: grid;
		margin-inline: calc(-1 * var(--gutter));
	}
	header {
		padding: 0 var(--gutter) 0 calc(var(--gutter) + 54px);
		text-align: right;
	}
	h2 {
		font: italic 800 clamp(22px, 6.500vw, 29px)/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	p {
		margin-top: 3px;
		font: italic 400 22px/1.1 var(--font-accent);
	}
	ul {
		display: flex;
		margin-top: clamp(0px, 2svh - 10px, 14px);
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	li {
		flex: 0 0 100%;
		scroll-snap-align: start;
		scroll-snap-stop: always;
	}
	button {
		display: flex;
		align-items: center;
		justify-self: end;
		gap: 12px;
		min-height: 44px;
		padding-inline: 12px calc(var(--gutter) - 6px);
	}
	.ticks {
		display: flex;
		gap: 7px;
	}
	i {
		width: 12px;
		height: 4px;
		background: currentColor;
		opacity: 0.42;
		transform: skewX(-24deg);
		transition:
			width var(--motion-base) var(--motion-ease-out),
			opacity var(--motion-base);
	}
	.on {
		width: 30px;
		opacity: 1;
	}
</style>
