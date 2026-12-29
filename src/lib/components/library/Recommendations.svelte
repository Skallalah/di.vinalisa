<script lang="ts">
	import { recommendationShelves } from '#lib/domain/recommendations.ts';
	import Page from './Page.svelte';
	import RecommendationShelf from './RecommendationShelf.svelte';

	/** Une gamme de prix par page. */
</script>

{#each recommendationShelves as shelf, index (shelf.tier)}
	<Page>
		{#if !index}<h1 class="visually-hidden">Trouver une bouteille</h1>{/if}
		<RecommendationShelf {...shelf} />
	</Page>
{/each}
