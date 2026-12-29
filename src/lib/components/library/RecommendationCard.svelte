<script lang="ts">
	import { sparklesOf, type Recommendation } from '#lib/domain/recommendations.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { link } from '#lib/paths.ts';
	import CountryMap from '../guide/CountryMap.svelte';
	import WineFacts from '../WineFacts.svelte';

	/** Une bouteille recommandée : les mêmes faits que dans la collection, puis sa région sur la carte des Régions. */
	let { pick }: { pick: Recommendation } = $props();
	const { wine } = $derived(pick);
	const region = $derived(regionNames.find((name) => name === wine.region));
	const extra = $derived(
		([['Où la trouver', pick.foundAt], ['Soufflée par', pick.signature]] as [string, string | undefined][]).filter(([, value]) => value)
	);
</script>

{#snippet card()}
	<h3 style:--letters={Math.max(wine.title.length, 9)}>{wine.title}</h3>
	<div class="bottle">
		<img src={link(wine.imagePath!)} alt="Bouteille {wine.title}" loading="lazy" />
		<WineFacts {wine} {extra} sparkles={sparklesOf(wine.priceEuros!)} />
	</div>
	{#if region}<div class="map"><CountryMap focus={region} /></div>{/if}
{/snippet}

{#if pick.isTasted}<a class="card" href={link(`/collection/${wine.id}`)}>{@render card()}</a>{:else}<div class="card">{@render card()}</div>{/if}

<style>
	.card {
		display: flex;
		flex-direction: column;
		height: 100%;
	}
	h3 {
		padding-inline: var(--gutter);
		font-size: min(46px, (min(100vw, var(--page-width)) - 44px) / (var(--letters) * 0.5));
		line-height: 1;
		letter-spacing: -0.04em;
		text-align: center;
		white-space: nowrap;
	}
	.bottle {
		--fact-size: 22px;
		--fact-gap: 12px;
		flex: 1;
		display: grid;
		grid-template-columns: 44% minmax(0, 1fr);
		align-items: center;
		gap: 12px;
		padding: 16px var(--gutter) 20px;
	}
	img {
		width: 100%;
		height: clamp(330px, 100svh - 404px, 480px);
		object-fit: contain;
		filter: drop-shadow(0 12px 12px rgb(30 12 5 / 0.38));
	}
	/* Le fond clair et le biais des Régions : la carte y garde ses couleurs. */
	.map {
		padding: 44px 14px 40px;
		background: var(--color-linen);
		clip-path: polygon(0 26px, 100% 0, 100% 100%, 0 100%);
	}
</style>
