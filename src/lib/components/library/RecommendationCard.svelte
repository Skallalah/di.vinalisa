<script lang="ts">
	import { sparklesOf, type Recommendation } from '#lib/domain/recommendations.ts';
	import { link } from '#lib/paths.ts';
	import WineFacts from '../WineFacts.svelte';

	/** Une bouteille recommandée : les mêmes faits que dans la collection, sa région sur le petit plan de la France. */
	let { pick }: { pick: Recommendation } = $props();
	const { wine } = $derived(pick);
	const extra = $derived(
		([['Où la trouver', pick.foundAt], ['Soufflée par', pick.signature]] as [string, string | undefined][]).filter(([, value]) => value)
	);
</script>

{#snippet card()}
	<h3 style:--letters={Math.max(wine.title.length, 9)}>{wine.title}</h3>
	<div class="bottle">
		<img src={link(wine.imagePath!)} alt="Bouteille {wine.title}" loading="lazy" />
		<WineFacts {wine} {extra} isMapped sparkles={sparklesOf(wine.priceEuros!)} />
	</div>
{/snippet}

{#if pick.isTasted}<a class="card" href={link(`/collection/${wine.id}`)}>{@render card()}</a>{:else}<div class="card">{@render card()}</div>{/if}

<style>
	h3 {
		display: grid;
		place-content: center;
		height: var(--name-height);
		padding-inline: var(--gutter);
		font-size: min(44px, (min(100vw, var(--page-width)) - 44px) / (var(--letters) * 0.5));
		line-height: 1;
		letter-spacing: -0.04em;
		white-space: nowrap;
	}
	.bottle {
		--fact-size: 21px;
		--fact-gap: 11px;
		display: grid;
		grid-template-columns: var(--bottle-width) minmax(0, 1fr);
		gap: 14px;
		padding: 0 var(--gutter) 40px;
	}
	img {
		width: 100%;
		height: var(--bottle-height);
		object-fit: contain;
		filter: drop-shadow(0 12px 12px rgb(30 12 5 / 0.38));
	}
</style>
