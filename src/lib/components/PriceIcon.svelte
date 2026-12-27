<script lang="ts">
	import type { PriceRange } from '#lib/domain/wine.ts';
	import Drawing from './Drawing.svelte';

	/** Le rat pour les petits prix, l'étincelle, puis le diamant. */
	let { range, size = 60 }: { range: PriceRange; size?: number } = $props();
</script>

{#if range === 'under-10'}<Drawing name="rat" {size} />
{:else}
	<svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
		{#if range === '10-to-50'}
			<path class="full" d="M21 6c1.200 14 4 17 17 19-13 2-15.800 5-17 19-1.200-14-4-17-17-19 13-2 15.800-5 17-19zM39 4c.5 5 1.500 6 6 7-4.500 1-5.500 2-6 7-.5-5-1.500-6-6-7 4.500-1 5.500-2 6-7z" />
		{:else}
			<path d="M13 9h22l9 11-20 21L4 20zM4 20h40M13 9l4 11 7 21 7-21 4-11M17 20l7-11 7 11" />
		{/if}
	</svg>
{/if}

<style>
	svg {
		display: block;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linejoin: round;
	}
	.full {
		fill: currentColor;
		stroke: none;
	}
</style>
