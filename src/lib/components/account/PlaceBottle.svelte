<script lang="ts">
	import type { Wine } from '#lib/domain/wine.ts';
	import BottleStage from '../BottleStage.svelte';

	/** La bouteille d'un lieu : celle que j'y ai goûtée, ou une silhouette qui attend. */
	let { wine, height }: { wine?: Wine; height: number } = $props();
</script>

<span style:height="{height}px" aria-hidden="true">
	{#if wine}<BottleStage {wine} />{:else}<i></i>{/if}
</span>

<style>
	span {
		display: block;
		width: fit-content;
	}
	i {
		display: block;
		height: 100%;
		aspect-ratio: 361 / 1400;
		background: #d6cbc3;
		mask: url('/bottles/generique.webp') 0 0 / 100% 100%;
	}
</style>
