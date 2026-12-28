<script lang="ts">
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import GrapeBunch, { type BunchGrape } from '#lib/components/GrapeBunch.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import CapStrip from '#lib/components/account/CapStrip.svelte';
	import CompletionMap from '#lib/components/account/CompletionMap.svelte';
	import Identity from '#lib/components/account/Identity.svelte';
	import TastingRow from '#lib/components/account/TastingRow.svelte';
	import { computeBadges } from '#lib/domain/badges.ts';
	import { computeExperience, findFormat } from '#lib/domain/experience.ts';
	import { findTastings } from '#lib/domain/profile.ts';
	import { computeProgress, grapeProgress, type GrapeProgress } from '#lib/domain/progress.ts';
	import { friendsState } from '#lib/state/friends.svelte.ts';
	import { eveningHistory } from '#lib/state/evening-history.svelte.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import { link } from '#lib/paths.ts';

	const { wines, notes } = $derived(notebookState);
	const evenings = $derived(eveningHistory.results);
	const tastings = $derived(findTastings(evenings));
	const badges = $derived(computeBadges(wines, notes, evenings));
	const earned = $derived(badges.filter(({ metal }) => metal).length);
	const progress = $derived(computeProgress(wines));
	const grapes = $derived(grapeProgress(wines));
	let grapeColor = $state<WineColor>('red');
	let isWholeBunch = $state(false);
	const shownGrapes = $derived(grapes[grapeColor]);
	/** Les cépages goûtés, d'autant plus gros qu'on en a bu de bouteilles. Les autres attendent qu'on les demande. */
	const toBunch = ({ tasted, others }: GrapeProgress): BunchGrape[] => {
		const most = Math.max(...tasted.map(({ count }) => count));
		return (isWholeBunch || !tasted.length ? [...tasted, ...others] : tasted).map(({ slug, name, count }) => ({
			slug, name, count, weight: count / Math.max(most, 1), detail: count ? `${count} vin${count > 1 ? 's' : ''}` : undefined
		}));
	};
	const bunches = $derived({ red: toBunch(grapes.red), white: toBunch(grapes.white) });
	const plural = (count: number, word: string) => (count > 1 ? `${word}s` : word);
</script>

<svelte:head><title>Mon compte | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<div class="head">
		<div class="title">
			<BrandTitle main="Mon compte" />
			<a href={link('/actus')} aria-label="Retour aux actus"><Icon name="close" /></a>
		</div>
		<Identity
			level={findFormat(computeExperience(wines, notes, evenings))}
			stats={[
				{ count: tastings.length, label: plural(tastings.length, 'dégustation'), href: '/compte/degustations' },
				{ count: wines.length, label: plural(wines.length, 'bouteille'), href: '/collection' },
				{ count: friendsState.current.length, label: plural(friendsState.current.length, 'ami'), href: '/compte/amis' }
			]}
		/>
	</div>

	<section class="part">
		<h2>Mes succès</h2>

		<div class="topic wide">
			<h3><a href={link('/compte/capsules')}>Mes capsules <Icon name="next" size={20} /></a><span>{earned} sur {badges.length}</span></h3>
			<CapStrip {badges} />
		</div>

		<div class="topic">
			<h3>Mon vignoble <span>{progress.tasted} sur {progress.total}</span></h3>
			<CompletionMap regions={progress.regions} />
		</div>

		<div class="topic">
			<h3>Mes cépages <span>{shownGrapes.tasted.length} sur {shownGrapes.tasted.length + shownGrapes.others.length}</span></h3>
			<GrapeBunch grapes={bunches} bind:color={grapeColor} sizeMeaning="Plus il est gros, plus tu en as goûté" />
			{#if shownGrapes.tasted.length && shownGrapes.others.length}
				<button class="more" aria-expanded={isWholeBunch} onclick={() => (isWholeBunch = !isWholeBunch)}>
					{isWholeBunch ? 'Ne garder que les cépages goûtés' : `Voir les ${shownGrapes.others.length} à découvrir`}
				</button>
			{/if}
		</div>
	</section>

	<section class="part last">
		<h2><a href={link('/compte/degustations')}>Mes dégustations <Icon name="next" size={26} /></a></h2>
		<ul class="tastings">
			{#each tastings.slice(0, 5) as tasting (tasting.id)}<li><TastingRow {tasting} height={104} /></li>{/each}
		</ul>
	</section>
</PageMood>

<style>
	/* Trois parties, trois fonds : le chapeau sur le lin, les succès sur le papier, les dégustations dans le noir de la Gazette. */
	.head {
		background: var(--color-linen);
	}
	.last {
		--accent: #fff;
		--rule: rgb(255 255 255 / 0.3);
		--text-soft: rgb(255 255 255 / 0.86);
		background: var(--color-ink);
		color: #fff;
	}
	.last :global(:focus-visible) {
		outline-color: #fff;
	}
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
	/*
	 * Une écriture par niveau : la page en capitales inclinées, une partie en grand Newsreader bordeaux,
	 * un sujet en Urbanist gras sous son filet.
	 */
	.part {
		padding-block: 48px 56px;
	}
	/* Le noir rejoint la barre d'onglets, même sous le bandeau de reprise, sans filet clair entre les deux. */
	.last {
		--banner: calc(var(--bottom-height) - var(--tab-bar-height));
		margin-bottom: calc(-1 * var(--banner));
		padding-bottom: calc(56px + var(--banner));
		box-shadow: 0 2px 0 var(--color-ink);
	}
	h2 {
		padding-inline: var(--gutter);
		font-size: clamp(36px, 10.6vw, 48px);
		line-height: 1;
		letter-spacing: -0.045em;
		color: var(--accent);
	}
	.topic {
		margin: 26px var(--gutter) 0;
	}
	.topic + .topic {
		margin-top: 52px;
	}
	h3 {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 46px;
		border-top: 2px solid var(--accent);
		font: 800 21px/1.2 var(--font-ui);
		letter-spacing: -0.01em;
	}
	h3 span {
		font-size: 16px;
		font-weight: 700;
		color: var(--accent);
		font-variant-numeric: tabular-nums;
	}
	h2 a,
	h3 a {
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: 46px;
	}
	/* La rangée de capsules file jusqu'au bord de l'écran. */
	.wide :global(ul) {
		margin-inline: calc(-1 * var(--gutter));
	}
	.more {
		display: block;
		min-height: 48px;
		margin: 6px auto 0;
		font-weight: 700;
		color: var(--accent);
	}
	.tastings {
		display: flex;
		gap: 30px;
		padding: 20px var(--gutter) 0;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.tastings li {
		flex: none;
	}
</style>
