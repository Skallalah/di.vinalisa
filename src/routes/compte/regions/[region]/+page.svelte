<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlaceBottle from '#lib/components/account/PlaceBottle.svelte';
	import PlaceHero from '#lib/components/account/PlaceHero.svelte';
	import { computeRegionProgress, sortGroups, toPercent, type GroupProgress } from '#lib/domain/progress.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import type { PageProps } from './$types';

	/** Une région : sa carte, puis ses sous-régions. Chacune a son écran. */
	let { data }: PageProps = $props();

	const wines = $derived(notebookState.wines);
	const progress = $derived(computeRegionProgress(data.name, wines));
	const slug = $derived(regionSlug(data.name));
	const share = $derived(toPercent(progress.wineCount, wines.length));
	const lead = $derived(
		progress.wineCount
			? `${progress.wineCount} vin${progress.wineCount > 1 ? 's' : ''}, soit ${share} % de tout ce que tu as goûté`
			: 'Aucun vin d’ici pour l’instant'
	);
	const firstWine = ({ appellations }: GroupProgress) => appellations.find(({ wines: found }) => found.length)?.wines[0];
</script>

<svelte:head><title>{data.name}, mes régions | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<PlaceHero title={data.name} {lead} back="/compte/regions" backLabel="Mes régions" {progress} tasted={progress.tasted} total={progress.total} />
	<ul aria-label="Sous-régions">
		{#each sortGroups(progress.groups) as group (group.slug)}
			<li>
				<a href="/compte/regions/{slug}/{group.slug}">
					<PlaceBottle wine={firstWine(group)} height={96} />
					<span class="words">
						<strong>{group.title}</strong>
						<span>{group.tastedCount} sur {group.appellations.length}</span>
						<span class="bar"><i style:width="{group.percent}%"></i></span>
					</span>
					<b class={{ none: !group.percent }}>{group.percent}&nbsp;%</b>
					<Icon name="next" size={20} />
				</a>
			</li>
		{/each}
	</ul>
	<a class="discover" href="/regions/{slug}">Découvrir la région</a>
</PageMood>

<style>
	ul {
		padding: 14px var(--gutter) 0;
	}
	li + li {
		border-top: 1px solid var(--rule);
	}
	li a {
		display: grid;
		grid-template-columns: 40px 1fr auto auto;
		align-items: center;
		gap: 14px;
		padding-block: 16px;
	}
	.words {
		display: grid;
		gap: 4px;
	}
	strong {
		font: 400 27px/1.02 var(--font-display);
		letter-spacing: -0.035em;
	}
	.words span {
		font-size: 14px;
		font-weight: 600;
		color: var(--text-soft);
	}
	.words .bar {
		height: 5px;
		margin-top: 6px;
		border-radius: 3px;
		overflow: hidden;
		background: var(--rule);
	}
	i {
		display: block;
		height: 100%;
		border-radius: 3px;
		background: var(--accent);
	}
	b {
		font-weight: 800;
		color: var(--accent);
	}
	.none {
		font-weight: 600;
		color: var(--text-soft);
	}
	.discover {
		display: grid;
		place-items: center;
		min-height: 54px;
		margin: 28px var(--gutter) 44px;
		border-radius: 27px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
	}
</style>
