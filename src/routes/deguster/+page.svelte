<script lang="ts">
	import { goto } from '$app/navigation';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import type { WineColor } from '#lib/domain/wine.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';

	function start(color: WineColor) {
		draftState.start(color);
		goto('/deguster/robe');
	}
</script>

<svelte:head><title>Noter un vin | Di.Vinalisa</title></svelte:head>
<BrandTitle main="Noter un vin" />
{#if draftState.current}
	<a href="/deguster/robe">Reprendre ma fiche</a>
	<button onclick={() => draftState.discard()}>Recommencer</button>
{:else}
	<button onclick={() => start('red')}>Vin rouge</button>
	<button onclick={() => start('white')}>Vin blanc</button>
{/if}
