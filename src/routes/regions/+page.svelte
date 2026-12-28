<script lang="ts">
	import { goto } from '$app/navigation';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import CountryMap from '#lib/components/guide/CountryMap.svelte';
	import { countTasted, regionSlug } from '#lib/domain/region-guide.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import { link } from '#lib/paths.ts';

	const counts = $derived(countTasted(notebookState.wines));
	const tasted = $derived(new Set(regionNames.filter((name) => counts.has(name))));
</script>

<svelte:head><title>Régions | Di.Vinalisa</title></svelte:head>

<PageMood universe="regions">
	<div class="screen">
		<header><BrandTitle main="La carte" sub="des régions françaises" /></header>
		<div class="map"><CountryMap {tasted} onopen={(name) => goto(link(`/regions/${regionSlug(name)}`))} /></div>
	</div>
</PageMood>

<style>
	.screen {
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--bottom-height));
	}
	/* Un bandeau noir au bord oblique, de la hauteur de celui des actus. */
	header {
		--title: #fff;
		height: calc(170px + env(safe-area-inset-top));
		padding: calc(26px + env(safe-area-inset-top)) var(--gutter) 0;
		background: var(--color-ink);
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 20px), 0 100%);
	}
	.map {
		flex: 1;
		display: grid;
		align-items: center;
		padding-block: 8px 24px;
		animation: approach var(--motion-reveal) var(--motion-ease-out);
	}
	/* Écrans bas : la carte se resserre, hors du bouton central. */
	@media (max-height: 820px) {
		.map {
			padding-inline: 24px;
		}
	}
	@keyframes approach {
		from {
			opacity: 0;
			transform: scale(0.92);
		}
	}
</style>
