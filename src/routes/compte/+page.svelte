<script lang="ts">
	import BandHeader from '#lib/components/BandHeader.svelte';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import CapBoard from '#lib/components/CapBoard.svelte';
	import CapSheet from '#lib/components/CapSheet.svelte';
	import FormatShelf from '#lib/components/FormatShelf.svelte';
	import FranceMap from '#lib/components/FranceMap.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PalateDiagram from '#lib/components/PalateDiagram.svelte';
	import { computeBadges, findNextBadge, findRegions, type Badge } from '#lib/domain/badges.ts';
	import { normalizeRegion } from '#lib/domain/collection.ts';
	import { countDiscoveries, findFormat } from '#lib/domain/discoveries.ts';
	import { formatDay } from '#lib/domain/format.ts';
	import { noteToWine } from '#lib/domain/notebook.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { computeRobeAppearance } from '#lib/domain/robe.ts';
	import { countGrapes, findTaste } from '#lib/domain/taste-profile.ts';
	import type { WineType } from '#lib/domain/wine.ts';
	import { eveningHistory } from '#lib/state/evening-history.svelte.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const typeNames: [WineType, string, string][] = [
		['red', 'rouge', 'rouges'],
		['white', 'blanc', 'blancs'],
		['sparkling', 'bulle', 'bulles']
	];
	
	const wines = $derived(notebookState.wines);
	const notes = $derived(notebookState.notes);
	const badges = $derived(computeBadges(wines, notes, eveningHistory.results));
	const earned = $derived(badges.filter(({ metal }) => metal).length);
	const discoveries = $derived(countDiscoveries(wines, notes));
	const format = $derived(findFormat(discoveries.total));
	const regions = $derived(findRegions(wines));
	const missingRegions = $derived(regionNames.filter((name) => !regions.has(name)));
	const grapes = $derived(countGrapes(wines));
	const taste = $derived(findTaste(notes));

	let openBadge = $state.raw<Badge>();
	let region = $state('');
	const byRegion = $derived(
		regionNames.map((name) => ({
			name,
			wines: wines.filter((wine) => wine.region && normalizeRegion(wine.region) === name)
		}))
	);
	const regionWines = $derived(byRegion.find(({ name }) => name === region)?.wines ?? []);
	const byType = $derived(
		typeNames
			.map(([type, one, many]) => ({ type, one, many, bottles: wines.filter((wine) => wine.type === type) }))
			.filter(({ bottles }) => bottles.length)
	);
	const chooseRegion = (name: string) => (region = name === region ? '' : name);
	const tally = $derived(
		(
			[
				[discoveries.regions, 'région'],
				[discoveries.appellations, 'appellation'],
				[discoveries.grapes, 'cépage'],
				[discoveries.aromas, 'arôme'],
				[discoveries.robes, 'robe']
			] as const
		).map(([count, one]) => ({ count, word: count > 1 ? `${one}s` : one }))
	);
	/** La longueur du plus long mot d'un nom borne sa taille : il ne dépasse jamais la colonne. */
	const lettersOf = (name: string) => Math.max(...name.split(/[\s-]/).map((word) => word.length));
</script>

<svelte:head><title>Mon compte | Di.Vinalisa</title></svelte:head>

<div class="page">
<BandHeader main="Mon compte">
	{#snippet action()}
		<a class="icon-button" href="/actus" aria-label="Retour aux actus"><Icon name="close" /></a>
	{/snippet}
</BandHeader>

<section class="palate">
	<p class="lead">Ton palais est au format</p>
	<h2 style:--letters={format.current.name.length}>{format.current.name}</h2>
	<FormatShelf total={discoveries.total} />
	<p class="count">
		<strong><b>{discoveries.total}</b>{'\u00a0'}{discoveries.total > 1 ? 'découvertes' : 'découverte'}</strong>
		{#if format.next}<span>Encore {format.remaining} avant {format.next.withArticle}</span>{/if}
	</p>
	<p class="tally">
		{#each tally as { count, word }, index (index)}
			<span><b>{count}</b> {word}</span><span class="visually-hidden">{index < tally.length - 1 ? ', ' : '.'}</span>
		{/each}
	</p>
	<p class="motto">Ici, on grandit en goûtant du nouveau, pas en buvant plus.</p>
</section>

<section class="caps black">
	<div class="heading">
		<h2>Mes capsules</h2>
		<p>{earned} sur {badges.length}</p>
	</div>
	<CapBoard {badges} next={findNextBadge(badges)} onselect={(badge) => (openBadge = badge)} />
</section>

<section class="regions">
	<h2><b>{regions.size}</b> régions sur 12</h2>
	<div class="map">
		<FranceMap selected={region ? [region] : []} tasted={regions} isDark={false} onselect={chooseRegion} />
	</div>
	<div class="names">
		{#each byRegion as { name, wines: { length: count } } (name)}
			<button aria-pressed={name === region} class={{ missing: !count }} onclick={() => chooseRegion(name)}>
				{name}{#if count}<sup>{count}</sup>{/if}
			</button>
		{/each}
	</div>
	{#if region}
		<div class="found" role="group" aria-label="Vins de la région">
			{#each regionWines as wine (wine.id)}
				<a href="/collection/{wine.id}">
					<div><BottleStage {wine} /></div>
					<strong>{wine.title}</strong>
				</a>
			{:else}
				<p>Pas encore de vin d’ici. Le prochain fera une découverte de plus.</p>
			{/each}
		</div>
	{/if}
</section>

<section class="colors" aria-label="Mes vins par couleur">
	{#each byType as { type, one, many, bottles } (type)}
		<div class={['band', type, { black: type === 'red' }]}>
			<h2><b>{bottles.length}</b> {bottles.length > 1 ? many : one}</h2>
			<ul>
				{#each bottles as wine (wine.id)}
					<li><a href="/collection/{wine.id}" aria-label={wine.title}><BottleStage {wine} /></a></li>
				{/each}
			</ul>
		</div>
	{/each}
</section>

<section class="grapes">
	<h2>Tes cépages</h2>
	<ul>
		{#each grapes as { name, count } (name)}
			<li style:--weight={(count - 1) / Math.max(1, grapes[0].count - 1)} style:--letters={lettersOf(name)}>{name}{#if count > 1}<sup>{count}</sup>{/if}</li>
		{/each}
	</ul>
</section>

<section class="taste">
	<h2>Ton vin idéal</h2>
	{#if taste}
		<p>La moyenne des {taste.count} {taste.color === 'red' ? 'rouges' : 'blancs'} que tu as notés 4 ou plus.</p>
		<div class="drop">
			<PalateDiagram color={taste.color} palate={taste.palate} colorHex={taste.color === 'red' ? '#913438' : '#eabd3e'} />
		</div>
	{:else}
		<p>Note au moins deux rouges ou deux blancs 4 ou plus : leur forme en bouche se dessinera ici.</p>
	{/if}
</section>

<section class="notes">
	<h2>Mes fiches</h2>
	{#if notes.length}
		<ul>
			{#each notes as note (note.id)}
				<li>
					<a class="note" href="/collection/{note.id}">
						<i style:background={computeRobeAppearance(note.robe).colorHex}></i>
						<strong>{noteToWine(note).title}</strong>
						<span>{note.rating} sur 5, {formatDay(note.startedAt)}</span>
						<Icon name="next" size={20} />
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="empty">Ta première fiche s’écrira ici.</p>
	{/if}
	<a class="button" href="/deguster">Noter un vin</a>
</section>
</div>

{#if openBadge}
	<CapSheet
		badge={openBadge}
		missing={openBadge.id === 'regions' ? missingRegions : []}
		onclose={() => (openBadge = undefined)}
	/>
{/if}

<style>
	/* Le papier blanc du carnet, y compris sous les coupes en biais. */
	.page {
		--color-paper: #fff;
		background: #fff;
	}
	/* La seconde ligne des titres de section, et les titres eux-mêmes. */
	h2 {
		font: italic 800 clamp(30px, 9vw, 40px) / 0.95 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	h2 b {
		display: block;
		font: 400 clamp(112px, 34vw, 150px) / 0.82 var(--font-display);
		font-style: normal;
		letter-spacing: -0.06em;
		font-variant-numeric: lining-nums;
	}

	/* Le format du palais, en double page. */
	.palate {
		padding: 18px 0 56px;
	}
	.lead {
		padding-inline: var(--gutter);
		font: italic 400 25px/1.1 var(--font-accent);
	}
	.palate h2 {
		padding: 6px var(--gutter) 0 calc(var(--gutter) - 4px);
		font: 400 min(112px, 26vw, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.68)) / 0.92 var(--font-display);
		letter-spacing: -0.055em;
		text-transform: none;
	}
	.count {
		display: grid;
		gap: 8px;
		margin: 0 var(--gutter);
		padding-block: 26px 20px;
		border-bottom: 1px solid var(--grey-3);
	}
	.count strong {
		font: 400 30px/1 var(--font-display);
		letter-spacing: -0.02em;
	}
	.count b {
		font-weight: 400;
		font-size: 92px;
		line-height: 0.8;
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	.count span {
		font-weight: 700;
	}
	.tally {
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		margin: 0 var(--gutter);
		text-align: center;
	}
	.tally > span:not(.visually-hidden) {
		grid-column: span 2;
		padding-block: 14px;
		border-bottom: 1px solid var(--grey-3);
		font-size: 13.5px;
		font-weight: 600;
	}
	.tally > span:nth-child(7),
	.tally > span:nth-child(9) {
		grid-column: span 3;
	}
	.tally b {
		display: block;
		font: 400 38px/1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
	}
	.motto {
		margin-top: 20px;
		padding-inline: var(--gutter);
		font: italic 400 21px/1.3 var(--font-accent);
		text-wrap: balance;
	}

	/* La planche noire des capsules. */
	.caps {
		padding: 56px 0 40px;
		clip-path: polygon(0 26px, 100% 0, 100% 100%, 0 100%);
	}
	.heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding: 0 var(--gutter) 6px;
	}
	.heading p {
		font: italic 400 24px/1 var(--font-accent);
		white-space: nowrap;
	}

	/* La carte sur papier, comme sur les pages Région. */
	.regions {
		padding: 46px 0 52px;
	}
	.regions h2 {
		padding-inline: var(--gutter);
		font-size: clamp(26px, 7.4vw, 34px);
	}
	.regions h2 b {
		color: var(--accent-text);
	}
	.map {
		position: relative;
		height: clamp(330px, 50svh, 430px);
	}
	.names {
		display: flex;
		flex-wrap: wrap;
		padding-inline: calc(var(--gutter) - 9px);
	}
	.names button {
		position: relative;
		min-width: 44px;
		min-height: 44px;
		padding-inline: 9px;
		font: 400 23px/1 var(--font-display);
		letter-spacing: -0.02em;
		color: var(--accent-text);
	}
	.names .missing {
		font: italic 400 20px/1 var(--font-accent);
		color: var(--grey-text);
	}
	.names button::after {
		content: '';
		position: absolute;
		inset: auto 9px 5px;
		height: 3px;
		background: currentColor;
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	.names [aria-pressed='true']::after {
		transform: skewX(-24deg);
	}
	sup {
		margin-left: 3px;
		font: 700 0.52em/1 var(--font-ui);
		letter-spacing: 0;
		vertical-align: 0.75em;
	}
	.found {
		display: flex;
		gap: 30px;
		padding: 34px var(--gutter) 4px;
		overflow-x: auto;
		scrollbar-width: none;
		animation: rise var(--motion-slow) var(--motion-ease-out);
	}
	.found a {
		display: grid;
		flex: none;
		justify-items: center;
		align-content: start;
		gap: 14px;
		max-width: 110px;
		text-align: center;
		font: 400 18px/1.05 var(--font-display);
	}
	.found a > div {
		height: 210px;
	}
	.found strong {
		font-weight: 400;
	}

	/* Trois blocs coupés en biais : noir, gris, blanc. */
	.colors {
		--slant: 28px;
	}
	.band {
		position: relative;
		margin-top: calc(-1 * var(--slant));
		padding: 58px 0 40px;
		overflow: clip;
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
	}
	.band:first-child {
		margin-top: 0;
	}
	.band:nth-child(even) {
		clip-path: polygon(0 0, 100% var(--slant), 100% 100%, 0 100%);
	}
	.white {
		background: var(--grey-1);
	}
	.sparkling {
		background: #fff;
	}
	.band h2 {
		display: flex;
		align-items: flex-end;
		gap: 14px;
		padding-inline: var(--gutter);
	}
	.band ul {
		display: flex;
		gap: 24px;
		padding: 26px var(--gutter) 12px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.band li {
		flex: none;
		height: 250px;
		view-timeline: --bottle-light inline;
	}
	.band a {
		display: block;
		height: 100%;
	}

	/* Les cépages, en typographie de magazine. */
	.grapes {
		padding: 56px var(--gutter) 64px;
	}
	.grapes ul {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 6px 18px;
		margin-top: 24px;
		padding-block: 18px;
		border-block: 1px solid var(--grey-3);
	}
	/* Plus un cépage revient, plus il prend de place. */
	.grapes li {
		font: 400 min(calc(22px + 46px * var(--weight)), (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.56)) / 1.05 var(--font-display);
		letter-spacing: -0.04em;
		color: color-mix(in oklab, var(--color-ink) calc(62% + 38% * var(--weight)), #fff);
	}

	.taste {
		padding: 58px var(--gutter) 40px;
		background: var(--grey-1);
		clip-path: polygon(0 26px, 100% 0, 100% 100%, 0 100%);
	}
	.taste p {
		max-width: 24em;
		margin-top: 14px;
		font: italic 400 21px/1.3 var(--font-accent);
	}
	.drop {
		position: relative;
		height: 390px;
	}

	.notes {
		padding: 52px var(--gutter) 60px;
	}
	.notes ul,
	.empty {
		margin-top: 22px;
	}
	.notes li {
		margin-inline: calc(-1 * var(--gutter));
		border-top: 1px solid var(--grey-3);
	}
	.notes li:last-child {
		border-bottom: 1px solid var(--grey-3);
	}
	.note {
		display: grid;
		grid-template-columns: 40px 1fr auto;
		column-gap: 14px;
		align-items: center;
		padding: 14px var(--gutter);
		transition: background-color var(--motion-fast);
	}
	.note:active {
		background: var(--grey-1);
	}
	.note:focus-visible {
		outline-offset: -3px;
	}
	.note i {
		grid-row: span 2;
		width: 40px;
		height: 40px;
		border-radius: 50%;
	}
	.note strong {
		font: 400 26px/1.1 var(--font-display);
		letter-spacing: -0.022em;
	}
	.note span {
		grid-row: 2;
		grid-column: 2;
		font-size: 14px;
		color: var(--text-soft);
	}
	.note :global(svg) {
		grid-area: 1 / 3 / 3 / 4;
	}
	.notes .button {
		margin-top: 30px;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(24px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.found {
			animation: none;
		}
	}
</style>
