<script lang="ts">
	import type { Wine } from '#lib/domain/wine.ts';

	/** La bouteille cachée : sa silhouette noire, ourlée de blanc, marquée d'un point d'interrogation. À la hauteur de son parent. */
	let { wine }: { wine: Wine } = $props();

	const isCutOut = $derived(wine.imagePath && !wine.imagePath.startsWith('data:'));
</script>

<div class="masked" role="img" aria-label="Bouteille masquée">
	<div class="shape">
		{#if isCutOut}
			<!-- La photo, invisible, donne ses proportions à la silhouette. -->
			<img src={wine.imagePath} alt="" />
			<i style:mask-image="url({wine.imagePath})"></i>
		{:else}
			<i class="plate"></i>
		{/if}
	</div>
	<b>?</b>
</div>

<style>
	.masked {
		position: relative;
		width: fit-content;
		height: 100%;
	}
	/* L'ourlet de lumière est sur la forme seule : le signe reste net. */
	.shape {
		height: 100%;
		filter: drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff);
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
		background: #161514;
		mask-size: 100% 100%;
	}
	.plate {
		position: static;
		display: block;
		height: 100%;
		aspect-ratio: 0.31;
	}
	b {
		position: absolute;
		inset: 54% 0 auto;
		color: #fff;
		font: italic 400 40px/1 var(--font-accent);
		text-align: center;
	}
</style>
