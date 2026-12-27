<script lang="ts">
	import type { GroupProgress } from '#lib/domain/progress.ts';

	/** Une case par AOC, pleine quand elle est goûtée. */
	let { group }: { group: GroupProgress } = $props();
	const cells = $derived(group.appellations.toSorted((a, b) => Number(!!b.wines.length) - Number(!!a.wines.length)));
</script>

<span aria-hidden="true">{#each cells as { name, wines } (name)}<i class={{ full: wines.length }}></i>{/each}</span>

<style>
	span {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 3px;
	}
	i {
		width: 15px;
		height: 9px;
		background: var(--rule);
		transform: skewX(-20deg);
	}
	.full {
		background: var(--accent);
	}
</style>
