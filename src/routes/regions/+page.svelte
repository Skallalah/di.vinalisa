<script lang="ts">
	import { goto } from '$app/navigation';
	import BandHeader from '#lib/components/BandHeader.svelte';
	import CountryMap from '#lib/components/guide/CountryMap.svelte';
	import { countTasted, regionSlug } from '#lib/domain/region-guide.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const counts = $derived(countTasted(notebookState.wines));
	const tasted = $derived(new Set(regionNames.filter((name) => counts.has(name))));
</script>

<svelte:head><title>Régions | Di.Vinalisa</title></svelte:head>

<div class="screen">
	<BandHeader main="La carte des régions" sub="françaises" />
	<div class="map"><CountryMap {tasted} onopen={(name) => goto(`/regions/${regionSlug(name)}`)} /></div>
	<p><b>{tasted.size} régions sur {regionNames.length}</b> déjà goûtées</p>
</div>

<style>
	.screen {
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--bottom-height));
		background: #fff;
	}
	.map {
		flex: 1;
		display: grid;
		align-items: center;
		padding-block: 10px;
	}
	p {
		padding: 0 var(--gutter) 24px;
		text-align: center;
	}
	b {
		color: var(--color-wine);
	}
</style>
