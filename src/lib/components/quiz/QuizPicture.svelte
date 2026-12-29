<script lang="ts">
	import type { QuizPicture } from '#lib/domain/quiz.ts';
	import AromaIcon from '../AromaIcon.svelte';
	import BottleStage from '../BottleStage.svelte';
	import Drawing from '../Drawing.svelte';
	import RegionMiniMap from '../library/RegionMiniMap.svelte';
	import { link } from '#lib/paths.ts';

	/** Ce que montre une question, centré dans la place qui reste. */
	let { picture }: { picture: QuizPicture } = $props();
</script>

<div class={picture.kind}>
	{#if picture.kind === 'bottle'}<BottleStage wine={picture.wine} />
	{:else if picture.kind === 'region'}<RegionMiniMap region={picture.region} />
	{:else if picture.kind === 'robe'}<img src={link(`/robes/${picture.hue}.webp`)} alt="" />
	{:else if picture.kind === 'aroma'}<AromaIcon id={picture.aroma} />
	{:else if picture.kind === 'portrait'}<img src={link(`/portraits/${picture.portrait}.svg`)} alt="" />
	{:else if picture.kind === 'drawing'}<Drawing name={picture.drawing} size={400} />{/if}
</div>

<style>
	/* Hors du flux : Safari mesure sinon la photo à sa taille d'origine et la décale. */
	div {
		position: absolute;
		inset: 0;
		display: grid;
		/* Une rangée de hauteur connue : sinon Safari laisse le dessin déborder sur les réponses. */
		grid-template: 100% / 100%;
		place-items: center;
		--land: #e9e6e3;
	}
	.bottle {
		inset: 0 auto 0 50%;
		translate: -50%;
		display: block;
	}
	.region :global(svg) {
		width: 100%;
		height: 100%;
	}
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
		mix-blend-mode: multiply;
	}
	.portrait img {
		position: static;
		width: auto;
		height: min(100%, 190px);
		mix-blend-mode: normal;
	}
	.drawing :global(i) {
		width: 100%;
		height: min(100%, 190px);
	}
	.aroma :global(svg) {
		width: auto;
		height: min(100%, 190px);
		aspect-ratio: 1;
	}
</style>
