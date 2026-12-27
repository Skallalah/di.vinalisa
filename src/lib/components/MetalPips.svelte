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
		gap: 4px;
	}
	/* Un parallélogramme par palier : creux tant qu'il n'est pas atteint. */
	i {
		width: 11px;
		height: 9px;
		border: 1.5px solid var(--grey-text);
		transform: skewX(-24deg);
	}
	.reached {
		border-color: var(--metal);
		background: var(--metal);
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
