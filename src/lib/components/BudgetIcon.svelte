<script lang="ts">
	import type { Sparkles } from '#lib/domain/recommendations.ts';
	import Drawing from './Drawing.svelte';

	/** Le rat, ou une à trois étincelles : le budget d'une bouteille, partout où on la recommande. */
	let { sparkles, size = 60 }: { sparkles: Sparkles; size?: number } = $props();
	/** Où se posent les étincelles (x, y, taille), selon leur nombre. */
	const places = [[], [[24, 24, 1.9]], [[17, 28, 1.6], [37, 13, 1]], [[24, 15, 1.4], [11, 35, 1.05], [37, 35, 1.05]]] as const;
</script>

{#if sparkles}
	<svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
		{#each places[sparkles] as [x, y, scale] (x)}
			<path transform="translate({x} {y}) scale({scale})" d="M0-10C.6-2 2-.6 10 0 2 .6.6 2 0 10-.6 2-2 .6-10 0-2-.6-.6-2 0-10Z" />
		{/each}
	</svg>
{:else}<Drawing name="rat" {size} />{/if}

<style>
	svg {
		display: block;
		flex: none;
		fill: currentColor;
	}
</style>
