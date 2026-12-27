<script lang="ts">
	import { goto } from '$app/navigation';
	import { countTasted, regionSlug } from '#lib/domain/region-guide.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import CountryMap from '../guide/CountryMap.svelte';

	const tasted = $derived(new Set(countTasted(notebookState.wines).keys()));
</script>

<div><CountryMap {tasted} onopen={(name) => goto(`/regions/${regionSlug(name)}`)} /></div>

<style>
	div {
		margin-inline: calc(-1 * var(--gutter));
	}
</style>
