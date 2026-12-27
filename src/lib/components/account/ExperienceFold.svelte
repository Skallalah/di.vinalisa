<script lang="ts">
	import { computeBadges, findLatestBadge, findNextBadge, findRegions, type Badge } from '#lib/domain/badges.ts';
	import { countDiscoveries, findFormat } from '#lib/domain/discoveries.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { eveningHistory } from '#lib/state/evening-history.svelte.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import CapBoard from '../CapBoard.svelte';
	import CapSheet from '../CapSheet.svelte';
	import FormatShelf, { formatBottlePath } from '../FormatShelf.svelte';
	import Icon from '../Icon.svelte';
	import CapThumb from './CapThumb.svelte';

	/** Mon expérience, repliée : le format de mon palais et ma dernière capsule. Dépliée : tout le reste. */
	let isOpen = $state(false);
	let openBadge = $state.raw<Badge>();

	const { wines, notes } = $derived(notebookState);
	const evenings = $derived(eveningHistory.results);
	const badges = $derived(computeBadges(wines, notes, evenings));
	const earned = $derived(badges.filter(({ metal }) => metal).length);
	const latest = $derived(findLatestBadge(wines, notes, evenings));
	const discoveries = $derived(countDiscoveries(wines, notes));
	const format = $derived(findFormat(discoveries.total));
	const missingRegions = $derived(regionNames.filter((name) => !findRegions(wines).has(name)));
	const plural = (count: number, word: string) => `${count}\u00a0${word}${count > 1 ? 's' : ''}`;
</script>

<section>
	<h2>
		<button aria-expanded={isOpen} aria-controls="experience" onclick={() => (isOpen = !isOpen)}>
			<img src={formatBottlePath} alt="" />
			<span class="level">
				<small>Mon expérience</small>
				<strong>{format.current.name}</strong>
				{#if latest}<span class="latest"><CapThumb face={latest} size={54} /><span><span class="visually-hidden">Dernière capsule : </span>{latest.title}</span></span>{/if}
			</span>
			<span class={['arrow', { open: isOpen }]}><Icon name="down" /></span>
		</button>
	</h2>
	<div id="experience" hidden={!isOpen}>
		{#if isOpen}
			<p class="count">
				<strong>{plural(discoveries.total, 'découverte')}</strong>
				{#if format.next}<span>Encore {format.remaining} avant {format.next.withArticle}</span>{/if}
			</p>
			<FormatShelf total={discoveries.total} />
			<p class="detail">
				{plural(discoveries.regions, 'région')}, {plural(discoveries.appellations, 'appellation')}, {plural(discoveries.grapes, 'cépage')},
				{plural(discoveries.aromas, 'arôme')}, {plural(discoveries.robes, 'robe')}. Ici, on grandit en goûtant du nouveau, pas en buvant plus.
			</p>
			<div class="heading"><h3>Mes capsules</h3><p>{earned} sur {badges.length}</p></div>
			<CapBoard {badges} next={findNextBadge(badges)} onselect={(badge) => (openBadge = badge)} />
		{/if}
	</div>
</section>

{#if openBadge}
	<CapSheet badge={openBadge} missing={openBadge.id === 'regions' ? missingRegions : []} onclose={() => (openBadge = undefined)} />
{/if}

<style>
	section {
		--slant: 26px;
		margin-top: 40px;
		padding-block: 34px 44px;
		background: radial-gradient(90% 60% at 50% 22%, #5a1717, transparent), #3a0c0c;
		clip-path: polygon(0 var(--slant), 100% 0, 100% calc(100% - var(--slant)), 0 100%);
	}
	button {
		display: grid;
		grid-template-columns: 46px 1fr auto;
		align-items: center;
		gap: 20px;
		width: 100%;
		padding: 8px var(--gutter);
		text-align: left;
	}
	button:focus-visible {
		outline-offset: -4px;
	}
	img {
		height: 164px;
		width: auto;
		max-width: none;
		filter: drop-shadow(0 12px 12px rgb(0 0 0 / 0.5));
	}
	.level {
		display: grid;
		gap: 6px;
		min-width: 0;
	}
	small {
		font: italic 400 20px/1 var(--font-accent);
	}
	.level strong {
		font: 400 clamp(38px, 12.500vw, 58px) / 0.92 var(--font-display);
		letter-spacing: -0.05em;
	}
	.latest {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 2px 0 0 -4px;
		font: 700 16px/1.15 var(--font-ui);
	}
	.arrow {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--veil);
		transition: rotate var(--motion-base) var(--motion-ease-out);
	}
	.open {
		rotate: 180deg;
	}
	#experience {
		padding-top: 26px;
	}
	.count {
		display: grid;
		padding-inline: var(--gutter);
		line-height: 1.35;
	}
	.count strong {
		font-size: 21px;
		font-weight: 800;
	}
	.detail {
		padding-inline: var(--gutter);
		font-size: 15px;
		text-wrap: pretty;
	}
	.heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding: 44px var(--gutter) 14px;
	}
	h3 {
		font-size: 38px;
		letter-spacing: -0.035em;
	}
	.heading p {
		font: italic 400 22px/1 var(--font-accent);
	}
</style>
