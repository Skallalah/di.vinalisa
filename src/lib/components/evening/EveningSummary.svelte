<script lang="ts">
	import { goto } from '$app/navigation';
	import { universes } from '#lib/design/universes.ts';
	import { normalizeRegion } from '#lib/domain/collection.ts';
	import { computeStandings, findFavorite, meId, scoreGuess, type Evening } from '#lib/domain/evening.ts';
	import { describeWine } from '#lib/domain/format.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import BottleStage from '../BottleStage.svelte';
	import BrandTitle from '../BrandTitle.svelte';
	import FranceMap from '../FranceMap.svelte';
	import LivingGradient from '../LivingGradient.svelte';
	import EveningFrame from './EveningFrame.svelte';
	import MainAction from './MainAction.svelte';
	import Podium from './Podium.svelte';
	import Standings from './Standings.svelte';
	import { link } from '#lib/paths.ts';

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
		await goto(link(isHost ? '/actus' : '/collection'));
		eveningState.leave();
	}
</script>

<EveningFrame title="Le bilan" isDark>
	<header><BrandTitle main="Le bilan" sub={evening.name} /></header>
	<div class="podium"><Podium {standings} /></div>
	{#if others.length}<div class="others"><Standings standings={others} showGains={false} /></div>{/if}

	{#if favorite}
		<section class="favorite" style:color={universes.taste.textColor}>
			<LivingGradient palette={universes.taste.palette} />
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
		padding: 44px 12px 0;
	}
	.others {
		padding: 22px var(--gutter) 0;
	}
	section {
		position: relative;
		padding: 40px var(--gutter) 0;
	}
	h2 {
		font-size: 40px;
		letter-spacing: -0.03em;
	}
	.favorite {
		display: grid;
		grid-template-columns: 38% 1fr;
		align-items: center;
		gap: 14px;
		margin-top: 40px;
		padding-block: 64px 58px;
		clip-path: polygon(0 28px, 100% 0, 100% calc(100% - 28px), 0 100%);
	}
	.bottle {
		position: relative;
		height: 300px;
		justify-self: center;
	}
	.story {
		position: relative;
		display: grid;
		gap: 12px;
		min-width: 0;
	}
	.story p {
		font: italic 400 21px/1.15 var(--font-accent);
	}
	.story h2 {
		font-size: clamp(40px, 12vw, 58px);
		line-height: 0.92;
	}
	.average b {
		font: 400 76px/0.75 var(--font-display);
		letter-spacing: -0.05em;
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
		margin-top: -34px;
	}
	.regions p {
		margin-top: 8px;
		font-size: 17px;
	}
	.shelf {
		display: flex;
		margin: 22px calc(-1 * var(--gutter)) 0;
		padding-inline: 10px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	li {
		display: grid;
		flex: 0 0 35%;
		justify-items: center;
		align-content: start;
		gap: 4px;
		padding-inline: 6px;
		text-align: center;
	}
	.standing {
		height: 210px;
		margin-bottom: 12px;
	}
	li strong {
		font: 400 20px/1.05 var(--font-display);
	}
	li span {
		font-size: 13px;
		line-height: 1.25;
	}
	em {
		font: italic 400 24px/1.1 var(--font-accent);
		color: var(--mark);
	}
	.kept {
		margin-top: 26px;
		font: 400 23px/1.2 var(--font-display);
	}
	small {
		display: block;
		margin-top: 10px;
		font-size: 13px;
		color: var(--text-soft);
	}
</style>
