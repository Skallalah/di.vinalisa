<script lang="ts">
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import AppellationPips from '#lib/components/account/AppellationPips.svelte';
	import CompletionMap from '#lib/components/account/CompletionMap.svelte';
	import ExperienceFold from '#lib/components/account/ExperienceFold.svelte';
	import FriendStrip from '#lib/components/account/FriendStrip.svelte';
	import GrapeCluster from '#lib/components/account/GrapeCluster.svelte';
	import Identity from '#lib/components/account/Identity.svelte';
	import PercentRing from '#lib/components/account/PercentRing.svelte';
	import TastingShelf from '#lib/components/account/TastingShelf.svelte';
	import Steps from '#lib/components/library/Steps.svelte';
	import { friends } from '#lib/domain/friends.ts';
	import { findTastings } from '#lib/domain/profile.ts';
	import { computeProgress, findNearestGoal, grapeProgress } from '#lib/domain/progress.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import { eveningHistory } from '#lib/state/evening-history.svelte.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const wines = $derived(notebookState.wines);
	const tastings = $derived(findTastings(eveningHistory.results));
	const progress = $derived(computeProgress(wines));
	const goal = $derived(findNearestGoal(progress));
	const grapes = $derived(grapeProgress(wines));
	const grapeColors = ['red', 'white'] as const;

	const shortList = 4;
	let isListOpen = $state(false);
	const groups = $derived(isListOpen ? progress.startedGroups : progress.startedGroups.slice(0, shortList));
	let grapeColor = $state(0);
	const shownGrapes = $derived(grapes[grapeColors[grapeColor]]);
	const plural = (count: number, word: string) => (count > 1 ? `${word}s` : word);
</script>

<svelte:head><title>Mon compte | Di.Vinalisa</title></svelte:head>

<PageMood universe="taste">
	<div class="title">
		<BrandTitle main="Mon compte" />
		<a href="/actus" aria-label="Retour aux actus"><Icon name="close" /></a>
	</div>
	<Identity
		stats={[
			{ count: tastings.length, label: plural(tastings.length, 'dégustation'), href: '#degustations' },
			{ count: wines.length, label: plural(wines.length, 'bouteille'), href: '/collection' },
			{ count: friends.length, label: plural(friends.length, 'ami'), href: '/compte/amis' }
		]}
	/>
	<FriendStrip {friends} />
	<TastingShelf {tastings} />
	<ExperienceFold />

	<div class="progress on-paper">
		<BrandTitle main="Ma progression" level={2} />
		{#if goal}
			<a class="goal" href="/compte/regions/{regionSlug(goal.region)}">
				<PercentRing percent={goal.percent} />
				<span>
					<strong>{goal.title}</strong>
					<span>{goal.missing.length === 1 ? `Plus qu’une AOC : ${goal.missing[0]}` : `Encore ${goal.missing.length} AOC pour tout goûter`}</span>
				</span>
				<Icon name="next" />
			</a>
		{/if}

		<section>
			<header><h2>Régions</h2><p><b>{progress.percent}&nbsp;%</b> du vignoble</p></header>
			<div class="map"><CompletionMap regions={progress.regions} /></div>
			<div class="legend"><span>0&nbsp;%</span><i aria-hidden="true"></i><span>100&nbsp;%</span></div>
			<p class="hint">Touche une région pour voir ses AOC</p>
		</section>

		<section>
			<header><h2>Sous-régions et AOC</h2><p><b>{progress.tasted}</b> sur {progress.total}</p></header>
			{#if groups.length}
				<ul class="groups">
					{#each groups as group (group.region + group.title)}
						<li>
							<a href="/compte/regions/{regionSlug(group.region)}">
								<PercentRing percent={group.percent} />
								<span><strong>{group.title}</strong><AppellationPips {group} /></span>
								<small>{group.tastedCount} sur {group.appellations.length}</small>
							</a>
						</li>
					{/each}
				</ul>
				{#if progress.startedGroups.length > shortList}
					<button class="more" aria-expanded={isListOpen} onclick={() => (isListOpen = !isListOpen)}>{isListOpen ? 'Voir moins' : 'Tout voir'}</button>
				{/if}
			{:else}
				<p>Ta première AOC s’affichera ici.</p>
			{/if}
		</section>

		<section>
			<header>
				<h2>Cépages</h2>
				<p><b>{shownGrapes.tasted}</b> sur {shownGrapes.grapes.length}</p>
			</header>
			<Steps label="Couleur des raisins" options={['Raisins noirs', 'Raisins blancs']} value={grapeColor} onchange={(next) => (grapeColor = next)} />
			{#key grapeColor}<GrapeCluster grapes={shownGrapes.grapes} color={grapeColors[grapeColor]} />{/key}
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
		background: rgb(0 0 0 / 0.3);
	}
	.progress {
		--slant: 26px;
		margin-top: calc(-1 * var(--slant));
		padding: 64px var(--gutter) 60px;
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
	}
	.goal {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 14px;
		margin: 24px calc(-1 * var(--gutter) + 10px) 0;
		padding: 16px 30px 16px 28px;
		color: #fff;
		clip-path: polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%);
		--solid: var(--color-wine);
		--rule: rgb(255 255 255 / 0.26);
		--accent: #fff;
		background: var(--color-wine);
	}
	.goal strong,
	.groups strong {
		display: block;
		font: 400 25px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.goal span span {
		display: block;
		margin-top: 3px;
		font-size: 15px;
		font-weight: 600;
		line-height: 1.25;
	}
	section {
		padding-top: 52px;
	}
	header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}
	header h2 {
		font-size: 32px;
		letter-spacing: -0.035em;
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
		height: 10px;
		background: linear-gradient(90deg in oklab, #e4dad3, var(--color-wine));
		transform: skewX(-20deg);
	}
	.hint {
		margin-top: 10px;
		text-align: center;
		font: italic 400 17px/1.2 var(--font-accent);
		color: var(--text-soft);
	}
	.groups {
		margin-top: 12px;
	}
	.groups li + li {
		border-top: 1px solid var(--rule);
	}
	.groups a {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 16px;
		padding-block: 14px;
	}
	.groups strong {
		margin-bottom: 8px;
	}
	small {
		font-size: 14px;
		font-weight: 700;
		color: var(--text-soft);
		white-space: nowrap;
	}
	.more {
		min-height: 48px;
		font-weight: 700;
		color: var(--accent);
	}
	section :global([role='group'][aria-label='Couleur des raisins']) {
		margin-top: 10px;
	}
</style>
