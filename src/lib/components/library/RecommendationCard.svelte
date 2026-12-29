<script lang="ts">
	import { sparklesOf, type Recommendation } from '#lib/domain/recommendations.ts';
	import { link } from '#lib/paths.ts';
	import WineFacts from '../WineFacts.svelte';

	/** Une bouteille recommandée : ce qu'on sait d'elle, sa région sur le petit plan de la France. */
	let { pick }: { pick: Recommendation } = $props();
	const { wine } = $derived(pick);
	const extra = $derived(
		([['Où la trouver', pick.foundAt], ['Soufflée par', pick.signature]] as [string, string | undefined][]).filter(([, value]) => value)
	);
</script>

{#snippet card()}
	<h3 style:--letters={Math.max(wine.title.length, 9)}>{wine.title}</h3>
	<div class="bottle">
		<div class="photo"><img src={link(wine.imagePath!)} alt="Bouteille {wine.title}" loading="lazy" /></div>
		<WineFacts {wine} {extra} isBrief sparkles={sparklesOf(wine.priceEuros!)} />
	</div>
{/snippet}

{#if pick.isTasted}<a class="card" href={link(`/collection/${wine.id}`)}>{@render card()}</a>{:else}<div class="card">{@render card()}</div>{/if}

<style>
	.card {
		display: flex;
		flex-direction: column;
	}
	h3 {
		padding: 10px var(--gutter) 12px;
		font-size: min(48px, (min(100vw, var(--page-width)) - 44px) / (var(--letters) * 0.5));
		line-height: 1;
		letter-spacing: -0.04em;
		text-align: center;
		white-space: nowrap;
	}
	/* La bouteille sur toute la hauteur, ses faits au milieu, en face. */
	.bottle {
		--fact-size: 22px;
		--fact-gap: 12px;
		flex: 1;
		display: grid;
		grid-template-columns: 42% minmax(0, 1fr);
		align-items: center;
		gap: 14px;
		/* En bas, la place de l'ombre : la rangée qui défile la couperait net. */
		padding: 0 var(--gutter) 24px;
	}
	/* L'image prend la hauteur qui reste, sans jamais la décider. */
	.photo {
		position: relative;
		align-self: stretch;
		min-height: 200px;
	}
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
		object-position: center bottom;
		filter: drop-shadow(0 12px 12px rgb(30 12 5 / 0.38));
	}
	@media (max-height: 720px) {
		h3 {
			padding-block: 0 4px;
			font-size: min(38px, (min(100vw, var(--page-width)) - 44px) / (var(--letters) * 0.5));
		}
		.bottle {
			--fact-size: 18px;
			--fact-gap: 5px;
			--fact-map: 54px;
			--fact-icon: 38px;
		}
	}
</style>
