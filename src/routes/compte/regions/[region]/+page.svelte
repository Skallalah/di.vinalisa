<script lang="ts">
	import BackButton from '#lib/components/BackButton.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import AppellationPips from '#lib/components/account/AppellationPips.svelte';
	import CompletionMap from '#lib/components/account/CompletionMap.svelte';
	import PercentRing from '#lib/components/account/PercentRing.svelte';
	import { computeRegionProgress, toPercent } from '#lib/domain/progress.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import type { PageProps } from './$types';

	/** Ma progression dans une région : ses sous-régions, puis leurs AOC. */
	let { data }: PageProps = $props();

	const wines = $derived(notebookState.wines);
	const progress = $derived(computeRegionProgress(data.name, wines));
	/** Les sous-régions entamées d'abord ; les autres gardent leur ordre. */
	const groups = $derived(progress.groups.toSorted((a, b) => b.percent - a.percent));
	const share = $derived(toPercent(progress.wineCount, wines.length));
	const letters = $derived(Math.max(...data.name.split(/[\s-]/).map((word) => word.length), 6));
	/** Undefined : la sous-région la plus avancée est ouverte. Vide : tout est replié. */
	let picked = $state<string>();
	const openTitle = $derived(picked ?? groups[0]?.title);
	const highlighted = $derived(progress.groups.find(({ title }) => title === picked));
	const vins = (count: number) => `${count}\u00a0vin${count > 1 ? 's' : ''}`;
</script>

<svelte:head><title>{data.name}, ma progression | Di.Vinalisa</title></svelte:head>

<PageMood universe="taste">
	<header>
		<BackButton href="/compte" label="Mon compte" />
		<h1 style:--letters={letters}>{data.name}</h1>
		<p class="score"><b>{progress.percent}<small>&nbsp;%</small></b><span>{progress.tasted || 'Aucune'} AOC goûtée{progress.tasted > 1 ? 's' : ''} sur {progress.total}</span></p>
		<p class="share">
			{progress.wineCount ? `${vins(progress.wineCount)}${progress.tasted ? '' : ' sans AOC'}, soit ${share} % de tout ce que tu as goûté` : 'Aucun vin d’ici pour l’instant'}
		</p>
	</header>
	<div class="sheet on-paper">
		<div class="map"><CompletionMap regions={[progress]} region={data.name} {highlighted} /></div>
		<ul class="groups">
			{#each groups as group (group.title)}
				<li>
					<h2>
						<button aria-expanded={openTitle === group.title} onclick={() => (picked = openTitle === group.title ? '' : group.title)}>
							<PercentRing percent={group.percent} />
							<span class="name"><strong>{group.area ?? 'Toute la région'}</strong><AppellationPips {group} /></span>
							<span class="count">{group.tastedCount} sur {group.appellations.length}</span>
						</button>
					</h2>
					{#if openTitle === group.title}
						<ul class="names" aria-label={group.area ?? 'Toute la région'}>
							{#each group.appellations.toSorted((a, b) => b.wines.length - a.wines.length) as { name, wines: found } (name)}
								{#if found.length}
									<li class="tasted">
										<Icon name="check" size={20} /><strong>{name}</strong>
										<span>{vins(found.length)}, {toPercent(found.length, progress.wineCount)}&nbsp;% de tes vins d’ici</span>
									</li>
								{:else}<li>{name}</li>{/if}
							{/each}
						</ul>
					{/if}
				</li>
			{/each}
		</ul>
		<a class="discover" href="/regions/{regionSlug(data.name)}">Découvrir la région</a>
	</div>
</PageMood>

<style>
	header {
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 30px;
	}
	header :global(a) {
		margin: 0 0 20px -10px;
	}
	h1 {
		font-size: min(68px, 17vw, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.5));
		line-height: 0.92;
		letter-spacing: -0.045em;
	}
	.score {
		display: flex;
		align-items: baseline;
		gap: 14px;
		margin-top: 20px;
		font-weight: 700;
		font-size: 18px;
	}
	.score b {
		font: 400 92px/0.8 var(--font-display);
		letter-spacing: -0.06em;
		font-variant-numeric: lining-nums;
	}
	.score small {
		font-size: 0.5em;
	}
	.share {
		margin-top: 16px;
		font: italic 400 19px/1.25 var(--font-accent);
	}
	.sheet {
		padding: 34px var(--gutter) 40px;
		clip-path: polygon(0 26px, 100% 0, 100% 100%, 0 100%);
	}
	.map {
		height: 280px;
		margin-inline: calc(-1 * var(--gutter));
		overflow: hidden;
		mask-image: linear-gradient(transparent, #000 16%, #000 84%, transparent);
	}
	.groups > li + li {
		border-top: 1px solid var(--rule);
	}
	button {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 16px;
		width: 100%;
		padding-block: 14px;
		text-align: left;
	}
	.name strong {
		display: block;
		margin-bottom: 8px;
		font: 400 25px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.count {
		font: 700 14px/1 var(--font-ui);
		color: var(--text-soft);
		white-space: nowrap;
	}
	.names {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 6px;
		padding-bottom: 22px;
	}
	.names li {
		display: grid;
		align-items: center;
		min-height: 46px;
		padding: 7px 18px;
		background: var(--veil);
		color: var(--text-soft);
		font-size: 14.500px;
		font-weight: 600;
		line-height: 1.15;
		overflow-wrap: anywhere;
		clip-path: polygon(11px 0, 100% 0, calc(100% - 11px) 100%, 0 100%);
	}
	.names .tasted {
		grid-column: 1 / -1;
		grid-template-columns: auto 1fr;
		column-gap: 12px;
		min-height: 66px;
		padding-inline: 24px;
		background: var(--accent);
		color: var(--on-accent);
	}
	.tasted :global(svg) {
		grid-row: span 2;
	}
	.tasted strong {
		align-self: end;
		font: 400 23px/1.05 var(--font-display);
		letter-spacing: -0.025em;
	}
	.tasted span {
		align-self: start;
	}
	.discover {
		display: grid;
		place-items: center;
		min-height: 54px;
		margin-top: 26px;
		border-radius: 27px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
	}
</style>
