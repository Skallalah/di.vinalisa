<script lang="ts">
	import { recommendationShelves } from '#lib/domain/recommendations.ts';
	import RecommendationShelf from './RecommendationShelf.svelte';
</script>

{#each recommendationShelves as shelf (shelf.tier)}<RecommendationShelf {...shelf} />{/each}
