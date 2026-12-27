<script lang="ts">
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import CapStrip from '#lib/components/account/CapStrip.svelte';
	import CompletionMap from '#lib/components/account/CompletionMap.svelte';
	import GrapeCluster from '#lib/components/account/GrapeCluster.svelte';
	import Identity from '#lib/components/account/Identity.svelte';
	import RegionRows from '#lib/components/account/RegionRows.svelte';
	import TastingRow from '#lib/components/account/TastingRow.svelte';
	import Steps from '#lib/components/library/Steps.svelte';
	import { computeBadges } from '#lib/domain/badges.ts';
	import { computeExperience, findFormat } from '#lib/domain/experience.ts';
	import { friends } from '#lib/domain/friends.ts';
	import { findTastings } from '#lib/domain/profile.ts';
	import { computeProgress, grapeProgress } from '#lib/domain/progress.ts';
	import { eveningHistory } from '#lib/state/evening-history.svelte.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const { wines, notes } = $derived(notebookState);
	const evenings = $derived(eveningHistory.results);
	const tastings = $derived(findTastings(evenings));
	const badges = $derived(computeBadges(wines, notes, evenings));
	const progress = $derived(computeProgress(wines));
	const grapes = $derived(grapeProgress(wines));
	const grapeColors = ['red', 'white'] as const;
	let grapeColor = $state(0);
	const shownGrapes = $derived(grapes[grapeColors[grapeColor]]);
	const plural = (count: number, word: string) => (count > 1 ? `${word}s` : word);
</script>

<svelte:head><title>Mon compte | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<div class="title">
		<BrandTitle main="Mon compte" />
		<a href="/actus" aria-label="Retour aux actus"><Icon name="close" /></a>
	</div>
	<Identity
		level={findFormat(computeExperience(wines, notes, evenings))}
		stats={[
			{ count: tastings.length, label: plural(tastings.length, 'dégustation'), href: '/compte/degustations' },
			{ count: wines.length, label: plural(wines.length, 'bouteille'), href: '/collection' },
			{ count: friends.length, label: plural(friends.length, 'ami'), href: '/compte/amis' }
		]}
	/>

	<section>
		<header><h2>Mes dégustations</h2><a href="/compte/degustations">Tout voir</a></header>
		<ul class="tastings">
			{#each tastings.slice(0, 5) as tasting (tasting.id)}<li><TastingRow {tasting} height={92} /></li>{/each}
		</ul>
	</section>

	<section>
		<header><h2>Mes capsules</h2><a href="/compte/capsules">Tout voir</a></header>
		<CapStrip {badges} />
	</section>

	<div class="statistics">
		<BrandTitle main="Mes statistiques" level={2} />

		<section>
			<header><h3>Mon vignoble</h3><p><b>{progress.percent}&nbsp;%</b> goûté</p></header>
			<div class="map"><CompletionMap regions={progress.regions} /></div>
			<div class="legend"><span>0&nbsp;%</span><i aria-hidden="true"></i><span>100&nbsp;%</span></div>
		</section>

		<section>
			<header><h3>Régions</h3><p><b>{progress.tasted}</b> sur {progress.total}</p></header>
			<p class="note">Appellations goûtées : AOC, IGP et Vin de France.</p>
			<RegionRows regions={progress.regions} />
		</section>

		<section>
			<header><h3>Cépages</h3><p><b>{shownGrapes.tasted.length}</b> sur {shownGrapes.tasted.length + shownGrapes.others.length}</p></header>
			<Steps label="Couleur des raisins" options={['Raisins noirs', 'Raisins blancs']} value={grapeColor} onchange={(next) => (grapeColor = next)} />
			{#key grapeColor}<GrapeCluster progress={shownGrapes} color={grapeColors[grapeColor]} />{/key}
		</section>
	</div>
</PageMood>

<style>
	.title {
		display: flex;
		justify-content: space-between;
		padding: calc(24px + env(safe-area-inset-top)) 16px 0 var(--gutter);
	}
	.title a {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		margin-top: -4px;
		border-radius: 50%;
		background: var(--veil);
	}
	section {
		padding-top: 40px;
	}
	header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}
	section > header {
		padding-inline: var(--gutter);
	}
	.statistics header {
		padding-inline: 0;
	}
	h2,
	h3 {
		font-size: 30px;
		letter-spacing: -0.035em;
	}
	header a {
		display: grid;
		place-items: center;
		min-height: 44px;
		font-weight: 700;
		color: var(--accent);
	}
	.tastings {
		display: flex;
		gap: 30px;
		padding: 16px var(--gutter) 0;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.tastings li {
		flex: none;
	}
	.statistics {
		padding: 60px var(--gutter) 56px;
	}
	.statistics section:first-of-type {
		padding-top: 30px;
	}
	header p {
		flex: none;
		font: italic 400 18px/1 var(--font-accent);
		color: var(--text-soft);
	}
	header b {
		font: 400 34px/1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
		color: var(--accent);
	}
	.map {
		aspect-ratio: 512 / 524;
		margin: 14px -6px 0;
	}
	.legend {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		font-size: 13px;
		font-weight: 700;
	}
	.legend i {
		width: 140px;
		height: 8px;
		border-radius: 4px;
		background: linear-gradient(90deg in oklab, #e4dad3, var(--color-wine));
	}
	.note {
		margin: 6px 0 8px;
		font-size: 15px;
		color: var(--text-soft);
	}
	section :global([role='group'][aria-label='Couleur des raisins']) {
		margin-top: 10px;
	}
</style>
