<script lang="ts" module>
	import type { BadgeMetal } from '#lib/domain/badges.ts';

	export const metalNames: Record<BadgeMetal, string> = { copper: 'Cuivre', silver: 'Argent', gold: 'Or' };
	const metals: readonly BadgeMetal[] = ['copper', 'silver', 'gold'];

	/** Le métal de chaque palier ; le dernier est toujours en or. */
	export const metalsOf = (steps: readonly number[]) => metals.slice(-steps.length);
</script>

<script lang="ts">
	/** Une pastille de métal par palier, pleine une fois atteint. */
	let { steps, level }: { steps: readonly number[]; level: number } = $props();
</script>

<span aria-hidden="true">
	{#each metalsOf(steps) as metal, index (metal)}<i class={[metal, { reached: index < level }]}></i>{/each}
</span>

<style>
	span {
		display: inline-flex;
		gap: 5px;
	}
	i {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1.5px color-mix(in srgb, currentColor 38%, transparent);
	}
	.reached {
		box-shadow: none;
		background: radial-gradient(circle at 32% 28%, #fff, var(--metal) 48%);
	}
	.copper {
		--metal: #d47c55;
	}
	.silver {
		--metal: #c9c9cf;
	}
	.gold {
		--metal: #e6b24a;
	}
</style>
