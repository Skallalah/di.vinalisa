<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import { completionShade, computeProgress } from '#lib/domain/progress.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import type { RegionName } from '#lib/domain/regions.ts';
	import { regionShapes } from '#lib/map/france.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	/** Les douze régions, chacune par sa silhouette, d'autant plus foncée qu'on l'a explorée. */
	const progress = $derived(computeProgress(notebookState.wines));
	const rows = $derived(progress.regions.toSorted((a, b) => b.percent - a.percent || b.wineCount - a.wineCount));
	const shapeOf = (region: RegionName) => regionShapes.find(({ name }) => name === region)!;
	const viewOf = ([left, top, right, bottom]: readonly number[]) => `${left} ${top} ${right - left} ${bottom - top}`;
</script>

<svelte:head><title>Mes régions | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<PlainHeader title="Mes régions" lead="{progress.tasted} appellations goûtées sur {progress.total}" back="/compte" backLabel="Mon compte" isIndex />
	<ul>
		{#each rows as region (region.name)}
			{@render tile(region)}
		{/each}
	</ul>
</PageMood>

{#snippet tile(region: (typeof rows)[number])}
	<li>
		<a href="/compte/regions/{regionSlug(region.name)}">
			<svg viewBox={viewOf(shapeOf(region.name).bounds)} aria-hidden="true">
				<path d={shapeOf(region.name).path} style:--shade="{completionShade(region) * 100}%" />
			</svg>
			<strong>{region.name}</strong>
			<span><b>{region.percent}&nbsp;%</b> {region.tasted} sur {region.total}</span>
		</a>
	</li>
{/snippet}

<style>
	ul {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 34px 22px;
		padding: 0 var(--gutter) 52px;
	}
	a {
		display: grid;
	}
	svg {
		width: 100%;
		height: 120px;
		margin-bottom: 14px;
	}
	path {
		fill: color-mix(in oklab, var(--color-wine) var(--shade), #ddd1c8);
		fill-rule: evenodd;
	}
	strong {
		font: 400 25px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	span {
		margin-top: 4px;
		font-size: 15px;
		font-weight: 600;
		color: var(--text-soft);
	}
	b {
		font-weight: 800;
		color: var(--accent);
	}
</style>
