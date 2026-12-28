<script lang="ts">
	import type { Wine } from '#lib/domain/wine.ts';
	import { link } from '#lib/paths.ts';

	/** La bouteille cachée : seule sa silhouette se détache, ourlée de lumière. À la hauteur de son parent. */
	let { wine }: { wine: Wine } = $props();

	const isCutOut = $derived(wine.imagePath && !wine.imagePath.startsWith('data:'));
</script>

<div class="masked" role="img" aria-label="Bouteille masquée">
	{#if isCutOut}
		<!-- La photo, invisible, donne ses proportions à la silhouette. -->
		<img src={link(wine.imagePath ?? '')} alt="" />
		<i style:mask-image="url({link(wine.imagePath ?? '')})"></i>
	{:else}
		<i class="plate"></i>
	{/if}
</div>

<style>
	.masked {
		position: relative;
		width: fit-content;
		height: 100%;
		filter: var(--halo, drop-shadow(0 0 1px rgb(255 196 160 / 0.95)) drop-shadow(0 0 26px rgb(182 106 99 / 0.55)));
	}
	img {
		width: auto;
		max-width: none;
		height: 100%;
		visibility: hidden;
	}
	i {
		position: absolute;
		inset: 0;
		background: linear-gradient(96deg, #5d2a22, #160807 24%, #080303 62%, #29110e 88%, #6d352b);
		mask-size: 100% 100%;
	}
	.plate {
		position: static;
		display: block;
		height: 100%;
		aspect-ratio: 0.31;
	}
</style>
