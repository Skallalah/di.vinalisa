<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import type { RegionProgress } from '#lib/domain/progress.ts';
	import GroupRows from './GroupRows.svelte';
	import ProgressRow from './ProgressRow.svelte';

	/** Région, puis sous-régions, puis appellations : chaque niveau s'ouvre sur place. */
	let { regions }: { regions: readonly RegionProgress[] } = $props();

	const opened = new SvelteSet<string>();
	const rows = $derived(regions.toSorted((a, b) => b.percent - a.percent || b.tasted - a.tasted));
	const toggle = (name: string) => void (opened.delete(name) || opened.add(name));
</script>

<ul aria-label="Régions">
	{#each rows as { name, tasted, total, percent, groups } (name)}
		<ProgressRow title={name} {tasted} {total} {percent} isOpen={opened.has(name)} ontoggle={() => toggle(name)}>
			<GroupRows {groups} label="Sous-régions, {name}" isNested />
		</ProgressRow>
	{/each}
</ul>
