<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import CompletionMap from '#lib/components/account/CompletionMap.svelte';
	import GroupRows from '#lib/components/account/GroupRows.svelte';
	import { computeRegionProgress, toPercent, type GroupProgress } from '#lib/domain/progress.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import type { PageProps } from './$types';

	/** Ma progression dans une région : ses sous-régions, puis leurs appellations. */
	let { data }: PageProps = $props();

	const wines = $derived(notebookState.wines);
	const progress = $derived(computeRegionProgress(data.name, wines));
	const share = $derived(toPercent(progress.wineCount, wines.length));
	let highlighted = $state.raw<GroupProgress>();
	const lead = $derived(
		progress.wineCount
			? `${progress.wineCount} vin${progress.wineCount > 1 ? 's' : ''}, soit ${share} % de tout ce que tu as goûté`
			: 'Aucun vin d’ici pour l’instant'
	);
</script>

<svelte:head><title>{data.name}, mes statistiques | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<PlainHeader title={data.name} {lead} back="/compte" backLabel="Mon compte" />
	<div class="content">
		<p class="score"><b>{progress.percent}&nbsp;%</b> {progress.tasted || 'Aucune'} appellation{progress.tasted > 1 ? 's' : ''} sur {progress.total}</p>
		<div class="map"><CompletionMap regions={[progress]} region={data.name} {highlighted} /></div>
		<GroupRows groups={progress.groups} label="Sous-régions" onopen={(group) => (highlighted = group)} />
		<a class="discover" href="/regions/{regionSlug(data.name)}">Découvrir la région</a>
	</div>
</PageMood>

<style>
	.content {
		padding: 0 var(--gutter) 40px;
	}
	.score {
		display: flex;
		align-items: baseline;
		gap: 12px;
		font-weight: 700;
	}
	.score b {
		font: 400 64px/0.9 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
		color: var(--accent);
	}
	.map {
		height: 280px;
		margin-inline: calc(-1 * var(--gutter));
		overflow: hidden;
		mask-image: linear-gradient(transparent, #000 16%, #000 84%, transparent);
	}
	.discover {
		display: grid;
		place-items: center;
		min-height: 54px;
		margin-top: 30px;
		border-radius: 27px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
	}
</style>
