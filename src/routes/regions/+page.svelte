<script lang="ts">
	import { goto } from '$app/navigation';
	import CountryMap from '#lib/components/guide/CountryMap.svelte';
	import { countTasted, regionSlug } from '#lib/domain/region-guide.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const counts = $derived(countTasted(notebookState.wines));
	const tasted = $derived(new Set(regionNames.filter((name) => counts.has(name))));
</script>

<svelte:head><title>Régions | Di.Vinalisa</title></svelte:head>

<div class="screen">
	<header>
		<h1><span>La carte des régions</span> <em>françaises</em></h1>
	</header>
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
	header {
		padding: calc(20px + env(safe-area-inset-top)) var(--gutter) 38px;
		background: #000;
		color: #fff;
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 22px), 0 100%);
	}
	h1 {
		display: grid;
	}
	h1 span {
		font: italic 800 clamp(25px, 7.500vw, 35px) / 1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
		white-space: nowrap;
	}
	em {
		justify-self: end;
		font: italic 400 clamp(26px, 7.600vw, 35px) / 1 var(--font-accent);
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
