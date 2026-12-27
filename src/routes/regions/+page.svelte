<script lang="ts">
	import { goto } from '$app/navigation';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import CountryMap from '#lib/components/guide/CountryMap.svelte';
	import { wineMoods } from '#lib/design/palettes.ts';
	import { countTasted, regionSlug } from '#lib/domain/region-guide.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const counts = $derived(countTasted(notebookState.wines));
	const tasted = $derived(new Set(regionNames.filter((name) => counts.has(name))));
</script>

<svelte:head><title>Régions | Di.Vinalisa</title></svelte:head>

<PageMood mood={wineMoods.white}>
	<div class="screen">
		<header><BrandTitle main="La carte des régions" sub="françaises" /></header>
		<div class="map"><CountryMap {tasted} onopen={(name) => goto(`/regions/${regionSlug(name)}`)} /></div>
		<p><b>{tasted.size} régions sur {regionNames.length}</b> déjà goûtées</p>
	</div>
</PageMood>

<style>
	.screen {
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--bottom-height));
	}
	header {
		padding: calc(22px + env(safe-area-inset-top)) var(--gutter) 0;
	}
	.map {
		flex: 1;
		display: grid;
		align-items: center;
		padding-block: 8px;
		animation: approach var(--motion-reveal) var(--motion-ease-out);
	}
	p {
		padding: 0 var(--gutter) 24px;
		text-align: center;
		font: italic 400 21px/1.2 var(--font-accent);
	}
	b {
		display: block;
		font: 400 34px/1.1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
		color: var(--color-wine);
	}
	/* Écrans bas : la carte se resserre et le compte tient sur une ligne, hors du bouton central. */
	@media (max-height: 820px) {
		.map {
			padding-inline: 24px;
		}
		p {
			padding-bottom: 30px;
			font-size: 18px;
		}
		b {
			display: inline;
			font-size: 23px;
		}
	}
	@keyframes approach {
		from {
			opacity: 0;
			transform: scale(0.92);
		}
	}
</style>
