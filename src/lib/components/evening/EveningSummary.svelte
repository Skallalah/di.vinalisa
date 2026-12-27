<script lang="ts">
	import { goto } from '$app/navigation';
	import { normalizeRegion } from '#lib/domain/collection.ts';
	import { computeStandings, findFavorite, meId, scoreGuess, type Evening } from '#lib/domain/evening.ts';
	import { describeWine } from '#lib/domain/format.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import BottleStage from '../BottleStage.svelte';
	import BrandTitle from '../BrandTitle.svelte';
	import FranceMap from '../FranceMap.svelte';
	import EveningFrame from './EveningFrame.svelte';
	import MainAction from './MainAction.svelte';
	import Podium from './Podium.svelte';
	import Standings from './Standings.svelte';

	/** Le bilan : le podium, la bouteille préférée, les régions visitées, les vins de la soirée. */
	let { evening }: { evening: Evening } = $props();

	const standings = $derived(computeStandings(evening));
	const others = $derived(standings.slice(3));
	const favorite = $derived(findFavorite(evening));
	const regions = $derived([...new Set(evening.wines.flatMap(({ region }) => (region ? [normalizeRegion(region)] : [])))]);
	const oneDecimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
	const names = new Intl.ListFormat('fr');
	const isHost = $derived(evening.role === 'host');
	const tasted = $derived(
		evening.wines.map((wine, round) => {
			const mine = evening.answers[round][meId];
			return { wine, points: mine && scoreGuess(wine, mine.guess).total };
		})
	);
	async function close() {
		await goto(isHost ? '/actus' : '/collection');
		eveningState.leave();
	}
</script>

<EveningFrame title="Le bilan">
	<header><BrandTitle main="Le bilan" sub={evening.name} /></header>
	<div class="podium"><Podium {standings} /></div>
	{#if others.length}<div class="others"><Standings standings={others} showGains={false} /></div>{/if}

	{#if favorite}
		<section class="favorite">
			<div class="bottle"><BottleStage wine={favorite.wine} /></div>
			<div class="story">
				<p>La préférée de la table</p>
				<h2>{favorite.wine.title}</h2>
				<p class="average"><b>{oneDecimal.format(favorite.average)}</b> sur 5</p>
			</div>
		</section>
	{/if}

	{#if regions.length}
		<section class="regions">
			<div class="map"><FranceMap selected={regions} tasted={new Set()} isDark /></div>
			<h2>{regions.length > 1 ? `${regions.length} régions visitées` : 'Une région visitée'}</h2>
			<p>{names.format(regions)}</p>
		</section>
	{/if}

	<section>
		<h2>Les bouteilles</h2>
		<ul class="shelf">
			{#each tasted as { wine, points }, index (index)}
				<li>
					<b aria-hidden="true">{index + 1}</b>
					<div class="standing"><BottleStage {wine} /></div>
					<strong>{wine.title}</strong>
					<span>{describeWine(wine)}</span>
					{#if points !== undefined}<em>+{points}</em>{/if}
				</li>
			{/each}
		</ul>
		{#if !isHost}<p class="kept">Tes fiches sont déjà dans ta collection.</p>{/if}
		<small>Participants et réponses simulés dans cette version.</small>
	</section>
	<MainAction isSticky={false} onclick={close}>{isHost ? 'Terminer la soirée' : 'Voir ma collection'}</MainAction>
</EveningFrame>

<style>
	header {
		padding: calc(18px + env(safe-area-inset-top)) 66px 0 var(--gutter);
	}
	.podium {
		padding: 30px 14px 0;
	}
	.others {
		padding: 14px 10px 0;
	}
	section {
		position: relative;
		padding: 40px var(--gutter) 0;
	}
	h2 {
		font: italic 800 34px/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	/* La préférée : une page blanche au milieu du carnet noir, la bouteille en grand. */
	.favorite {
		display: grid;
		grid-template-columns: 38% minmax(0, 1fr);
		align-items: center;
		gap: 14px;
		margin-top: 40px;
		padding-block: 60px 56px;
		background: #fff;
		color: #000;
		clip-path: polygon(0 28px, 100% 0, 100% calc(100% - 28px), 0 100%);
	}
	.bottle {
		display: flex;
		justify-content: center;
		height: 380px;
	}
	.story {
		display: grid;
		gap: 14px;
		min-width: 0;
		overflow-wrap: break-word;
	}
	.story p {
		font: italic 400 22px/1.15 var(--font-accent);
	}
	.story h2 {
		font: 400 clamp(36px, 10.5vw, 54px)/0.94 var(--font-display);
		letter-spacing: -0.04em;
		text-transform: none;
	}
	.story .average {
		padding-top: 22px;
		border-top: 3px solid #000;
	}
	.average b {
		display: block;
		font: 400 112px/0.85 var(--font-display);
		letter-spacing: -0.06em;
		font-variant-numeric: lining-nums;
	}
	.regions {
		padding-top: 0;
	}
	.map {
		position: relative;
		height: 340px;
		margin-inline: calc(-1 * var(--gutter));
	}
	.regions h2 {
		margin-top: -30px;
	}
	.regions p {
		margin-top: 8px;
		font: italic 400 21px/1.2 var(--font-accent);
	}
	.shelf {
		display: flex;
		margin: 22px calc(-1 * var(--gutter)) 0;
		padding-inline: 12px;
		justify-content: safe center;
		overflow-x: auto;
		scrollbar-width: none;
	}
	li {
		display: grid;
		flex: 0 0 44%;
		justify-items: center;
		align-content: start;
		gap: 5px;
		padding-inline: 10px;
		text-align: center;
	}
	li + li {
		border-left: 1px solid rgb(255 255 255 / 0.26);
	}
	li b {
		justify-self: start;
		font: italic 800 44px/0.9 var(--font-ui);
		letter-spacing: -0.04em;
	}
	.standing {
		display: flex;
		justify-content: center;
		height: 280px;
		margin-bottom: 14px;
	}
	li strong {
		font: 400 22px/1.05 var(--font-display);
	}
	li span {
		font-size: 13px;
		line-height: 1.25;
		color: var(--grey-text);
	}
	em {
		margin-top: 5px;
		padding: 3px 16px 4px;
		background: var(--gold);
		color: #000;
		clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
		font: italic 800 17px/1.2 var(--font-ui);
	}
	.kept {
		margin-top: 26px;
		padding-top: 18px;
		border-top: 1px solid rgb(255 255 255 / 0.26);
		font: 400 25px/1.18 var(--font-display);
	}
	small {
		display: block;
		margin-top: 10px;
		font-size: 13px;
		color: var(--grey-text);
	}
</style>
