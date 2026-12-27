<script lang="ts">
	import type { RegionName } from '#lib/domain/regions.ts';
	import { landPath, regionShapes } from '#lib/map/france.ts';

	/** La France en gris, une région en bordeaux : le petit plan des infographies. */
	let { region, size = 84 }: { region: RegionName; size?: number } = $props();
	const shape = $derived(regionShapes.find(({ name }) => name === region)!);
</script>

<svg viewBox="32 0 516 526" width={size} aria-hidden="true" data-region={region}><path d={landPath} class="land" /><path d={shape.path} class="region" /></svg>

<style>
	svg {
		flex: none;
		display: block;
	}
	.land {
		fill: var(--land, #a6a6a6);
	}
	.region {
		fill: var(--region, var(--color-wine));
	}
</style>
