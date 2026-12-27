<script lang="ts" module>
	import type { RegionName } from '#lib/domain/regions.ts';

	/** Ce qu'on vient de toucher sur la carte : une région, ou la carte entière. */
	export interface MapRequest {
		region?: RegionName;
	}
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import type { RegionProgress } from '#lib/domain/progress.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import GroupRows from './GroupRows.svelte';
	import ProgressRow from './ProgressRow.svelte';

	/** Région, puis sous-régions, puis appellations : chaque niveau s'ouvre sur place. */
	let { regions, request }: { regions: readonly RegionProgress[]; request: MapRequest } = $props();

	const opened = new SvelteSet<string>();
	const rows = $derived(regions.toSorted((a, b) => b.percent - a.percent || b.tasted - a.tasted));
	const toggle = (name: string) => void (opened.delete(name) || opened.add(name));
	let list: HTMLElement;

	// La région touchée s'ouvre seule, et la page descend jusqu'à elle.
	$effect(() => {
		const { region } = request;
		if (!region) return;
		opened.clear();
		opened.add(region);
		tick().then(() => {
			const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
			list?.children[rows.findIndex(({ name }) => name === region)]?.scrollIntoView({ block: 'start', behavior: isStill ? 'auto' : 'smooth' });
		});
	});
</script>

<ul aria-label="Régions" bind:this={list}>
	{#each rows as { name, tasted, total, percent, groups } (name)}
		<ProgressRow title={name} {tasted} {total} {percent} isOpen={opened.has(name)} ontoggle={() => toggle(name)}>
			<GroupRows {groups} label="Sous-régions, {name}" isNested />
			<a href="/compte/regions/{regionSlug(name)}">Voir la carte de la région</a>
		</ProgressRow>
	{/each}
</ul>

<style>
	ul > :global(li) {
		scroll-margin-top: 20px;
	}
	a {
		display: flex;
		align-items: center;
		min-height: 48px;
		padding-left: 18px;
		font-weight: 700;
		color: var(--accent);
	}
</style>
