<script lang="ts">
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import CapBoard from '#lib/components/CapBoard.svelte';
	import CapSheet from '#lib/components/CapSheet.svelte';
	import FormatShelf from '#lib/components/FormatShelf.svelte';
	import FranceMap from '#lib/components/FranceMap.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import PalateDiagram from '#lib/components/PalateDiagram.svelte';
	import { robeMoods, wineMoods } from '#lib/design/palettes.ts';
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
	const plural = (count: number, one: string, many = `${one}s`) => `${count}\u00a0${count > 1 ? many : one}`;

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
</script>

<svelte:head><title>Mon compte | Di.Vinalisa</title></svelte:head>

<header>
	<LivingGradient palette={wineMoods.red.palette} />
	<div class="title">
		<BrandTitle main="Mon compte" />
		<a href="/actus" aria-label="Retour aux actus"><Icon name="close" /></a>
	</div>
	<div class="level">
		<p>Ton palais est au format</p>
		<h2>{format.current.name}</h2>
		<p class="count">
			<strong>{plural(discoveries.total, 'découverte')}</strong>
			{#if format.next}<span>Encore {format.remaining} avant {format.next.withArticle}</span>{/if}
		</p>
	</div>
	<FormatShelf total={discoveries.total} />
	<p class="detail">
		{plural(discoveries.regions, 'région')}, {plural(discoveries.appellations, 'appellation')}, {plural(discoveries.grapes, 'cépage')},
		{plural(discoveries.aromas, 'arôme')}, {plural(discoveries.robes, 'robe')}. Ici, on grandit en goûtant du nouveau, pas en buvant plus.
	</p>
</header>

<section class="caps">
	<div class="heading">
		<h2>Mes capsules</h2>
		<p>{earned} sur {badges.length}</p>
	</div>
	<CapBoard {badges} next={findNextBadge(badges)} onselect={(badge) => (openBadge = badge)} />
</section>

<section class="regions">
	<LivingGradient palette={['#5E3B33', '#B66A63', '#651B1B', '#8B6858', '#3A0A10']} />
	<h2>{regions.size} régions sur 12</h2>
	<div class="map">
		<FranceMap selected={region ? [region] : []} tasted={regions} isDark onselect={chooseRegion} />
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
	{#each byType as { type, one, many, bottles }, index (type)}
			<div class={['band', { mirrored: index % 2 }]} style:color={wineMoods[type].textColor}>
				<LivingGradient palette={wineMoods[type].palette} />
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
			<li style:--weight={(count - 1) / Math.max(1, grapes[0].count - 1)}>{name}{#if count > 1}<sup>{count}</sup>{/if}</li>
		{/each}
	</ul>
</section>

<section class="taste">
	<LivingGradient palette={robeMoods[taste?.color ?? 'red'].palette} />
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
	{#each notes as note (note.id)}
		<a class="note" href="/collection/{note.id}">
			<i style:background={computeRobeAppearance(note.robe).colorHex}></i>
			<strong>{noteToWine(note).title}</strong>
			<span>{note.rating} sur 5, {formatDay(note.startedAt)}</span>
		</a>
	{:else}
		<p>Ta première fiche s’écrira ici.</p>
	{/each}
	<a class="start" href="/deguster">Noter un vin</a>
</section>

{#if openBadge}
	<CapSheet
		badge={openBadge}
		missing={openBadge.id === 'regions' ? missingRegions : []}
		onclose={() => (openBadge = undefined)}
	/>
{/if}

<style>
	header,
	section {
		--slant: 26px;
		position: relative;
	}
	h2 {
		font-size: clamp(42px, 12vw, 58px);
		line-height: 0.95;
		letter-spacing: -0.035em;
	}
	header {
		color: #fff;
		overflow: clip;
		padding-bottom: 60px;
	}
	.title {
		position: relative;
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
	.level {
		position: relative;
		z-index: 1;
		padding: 26px var(--gutter) 0;
	}
	.level > p:first-child {
		font: italic 400 24px/1.1 var(--font-accent);
	}
	.level h2 {
		font-size: clamp(56px, 22vw, 104px);
		line-height: 0.86;
		letter-spacing: -0.055em;
		margin: 12px 0 16px -4px;
	}
	.count {
		display: grid;
		line-height: 1.35;
	}
	.count strong {
		font-size: 21px;
		font-weight: 800;
	}
	header :global(ol) {
		margin-top: -58px;
	}
	.detail {
		position: relative;
		padding: 0 var(--gutter) 0;
		font-size: 15px;
		text-wrap: pretty;
	}
	.caps {
		margin-top: calc(-1 * var(--slant));
		padding: 62px 0 74px;
		color: #fff;
		background: radial-gradient(90% 40% at 50% 22%, #54181a, transparent), #1d0506;
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
	}
	.heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding: 0 var(--gutter) 14px;
	}
	.heading p {
		font: italic 400 22px/1 var(--font-accent);
	}
	.regions {
		margin-top: calc(-1 * var(--slant));
		padding: 58px 0 66px;
		color: #fff;
		overflow: clip;
		clip-path: polygon(0 0, 100% var(--slant), 100% 100%, 0 100%);
	}
	.regions h2 {
		position: relative;
		z-index: 1;
		padding-inline: var(--gutter);
		pointer-events: none;
	}
	.map {
		position: relative;
		height: 370px;
		margin-top: -24px;
	}
	.regions :global(.map.dark) {
		--known: rgb(255 255 255 / 0.78);
	}
	.names {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		padding-inline: calc(var(--gutter) - 9px);
	}
	.names button {
		position: relative;
		min-height: 44px;
		padding-inline: 9px;
		font: 400 23px/1 var(--font-display);
		letter-spacing: -0.02em;
	}
	.names .missing {
		font: italic 400 20px/1 var(--font-accent);
		opacity: 0.72;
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
	button:focus-visible {
		outline-color: #fff;
	}
	.found {
		position: relative;
		display: flex;
		gap: 26px;
		padding: 26px var(--gutter) 0;
		overflow-x: auto;
		scrollbar-width: none;
		animation: rise var(--motion-slow) var(--motion-ease-out);
	}
	.found a {
		display: grid;
		flex: none;
		justify-items: center;
		gap: 14px;
		max-width: 110px;
		text-align: center;
		font: 400 18px/1.05 var(--font-display);
	}
	.found a > div {
		height: 170px;
	}
	.found strong {
		font-weight: 400;
	}
	.band {
		position: relative;
		margin-top: calc(-1 * var(--slant));
		padding: 50px 0 44px;
		overflow: clip;
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
	}
	.band.mirrored {
		clip-path: polygon(0 0, 100% var(--slant), 100% 100%, 0 100%);
	}
	.band h2 {
		position: relative;
		padding-inline: var(--gutter);
	}
	.band b {
		font-weight: 400;
		font-size: 1.9em;
		font-variant-numeric: lining-nums;
	}
	.band ul {
		position: relative;
		display: flex;
		gap: 20px;
		padding: 14px var(--gutter) 10px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.band li {
		flex: none;
		height: 176px;
		view-timeline: --bottle-light inline;
	}
	.band a {
		display: block;
		height: 100%;
	}
	.grapes {
		padding: 52px var(--gutter) 64px;
	}
	.grapes ul {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 18px;
		margin-top: 22px;
	}
	/* Plus un cépage revient, plus il prend de place. */
	.grapes li {
		font: 400 calc(25px + 36px * var(--weight)) / 1 var(--font-display);
		letter-spacing: -0.04em;
		color: color-mix(in oklab, var(--color-wine) calc(35% + 65% * var(--weight)), var(--color-brown));
	}
	.taste {
		padding: 54px var(--gutter) 40px;
		overflow: clip;
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
	}
	.taste h2,
	.taste p {
		position: relative;
	}
	.taste p {
		max-width: 24em;
		margin-top: 14px;
	}
	.drop {
		position: relative;
		height: 390px;
	}
	.notes {
		padding: 44px var(--gutter) 60px;
	}
	.notes h2 {
		margin-bottom: 16px;
	}
	.note {
		display: grid;
		grid-template-columns: 46px 1fr;
		column-gap: 14px;
		align-items: center;
		padding-block: 10px;
	}
	.note i {
		grid-row: span 2;
		width: 46px;
		height: 46px;
		border-radius: 50%;
	}
	.note strong {
		font: 400 24px/1.1 var(--font-display);
	}
	.note span {
		font-size: 14px;
	}
	.start {
		display: inline-block;
		margin-top: 18px;
		padding: 14px 26px;
		border-radius: 999px;
		background: var(--color-wine);
		color: #fff;
		font-weight: 700;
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
