<script lang="ts" module>
	const tabs = [
		{ id: 'terroir', label: 'Terroir' },
		{ id: 'aoc', label: 'AOC' },
		{ id: 'cepages', label: 'Cépages' },
		{ id: 'bouteilles', label: 'Bouteilles' },
		{ id: 'reperes', label: 'Repères' }
	] as const;
	type Tab = (typeof tabs)[number]['id'];
</script>

<script lang="ts">
	import AromaTile, { customColor } from '#lib/components/AromaTile.svelte';
	import BackButton from '#lib/components/BackButton.svelte';
	import Icon, { type IconName } from '#lib/components/Icon.svelte';
	import NoData from '#lib/components/NoData.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import AppellationBoard from '#lib/components/guide/AppellationBoard.svelte';
	import ProductionGlasses from '#lib/components/guide/ProductionGlasses.svelte';
	import ShareBars from '#lib/components/guide/ShareBars.svelte';
	import WineMap from '#lib/components/guide/WineMap.svelte';
	import WineShelf from '#lib/components/guide/WineShelf.svelte';
	import { moodOfWines, robeMoods } from '#lib/design/palettes.ts';
	import { findAroma } from '#lib/domain/aromas.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { grapes } from '#lib/domain/grapes.ts';
	import { appellationGroups, regionAromas, regionSlug, winesOf, type StatKind } from '#lib/domain/region-guide.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import type { PageProps, Snapshot } from './$types';

	let { data }: PageProps = $props();

	const { name, guide } = $derived(data);
	const wines = $derived(winesOf(name, notebookState.wines));
	/** Une région jamais goûtée reste dans une lumière neutre, en retrait. */
	const mood = $derived(moodOfWines(wines, robeMoods.white));
	/** Le plus long mot du nom décide de sa taille. */
	const letters = $derived(Math.max(...name.split(/[\s-]/).map((word) => word.length), 6));
	const aromas = $derived(regionAromas(name, notebookState.notes));
	const groups = $derived(appellationGroups(name, notebookState.wines));
	const tastedCount = $derived(groups.reduce((sum, group) => sum + group.tastedCount, 0));
	const knownCount = $derived(groups.reduce((sum, group) => sum + group.appellations.length, 0));
	const traits = $derived([
		{ icon: 'climate', label: 'Climat', text: guide.climate },
		{ icon: 'soils', label: 'Sols', text: guide.soils },
		{ icon: 'glass', label: 'Signe particulier', text: guide.style }
	] as const);
	const statIcons: Record<StatKind, IconName> = { area: 'area', growers: 'growers', bottles: 'collection', organic: 'organic', export: 'export' };
	const next = $derived(regionNames[(regionNames.indexOf(name) + 1) % regionNames.length]);

	let tab = $state<Tab>('terroir');
	let strip: HTMLElement;
	let isStuck = $state(false);
	const checkStuck = () => (isStuck = strip.getBoundingClientRect().top <= 0);
	/** Au retour d'une bouteille, on retrouve l'onglet où on l'avait touchée. */
	export const snapshot: Snapshot<Tab> = { capture: () => tab, restore: (value) => (tab = value) };

	function open(id: Tab) {
		tab = id;
		// L'onglet choisi depuis le bas d'une longue page commence par son début.
		if (strip.getBoundingClientRect().top <= 0) strip.parentElement!.scrollIntoView();
	}
	function move(event: KeyboardEvent) {
		const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
		if (!step) return;
		event.preventDefault();
		open(tabs[(tabs.findIndex(({ id }) => id === tab) + step + tabs.length) % tabs.length].id);
		strip.querySelector<HTMLElement>(`#onglet-${tab}`)!.focus();
	}
	const entryOf = (grape: string) => grapes.find((entry) => entry.name === grape);
	const colorOf = (grape: string) => {
		const entry = entryOf(grape);
		return !entry ? '#b5b2af' : entry.color === 'red' ? 'var(--accent)' : '#cdb350';
	};
	const hrefOf = (grape: string) => {
		const entry = entryOf(grape);
		return entry && `/ressources/cepages/${entry.slug}`;
	};
</script>

<svelte:window onscroll={checkStuck} />
<svelte:head><title>{name} | Di.Vinalisa</title></svelte:head>

<PageMood {mood}>
	<article>
		<header>
			<BackButton href="/regions" label="Retour à la carte" />
			<!-- Un nom court se tient à côté du retour, comme sur une fiche de vin ; un long passe dessous. -->
			<h1 class={{ long: name.length > 8 }} style:--letters={letters}>{name}</h1>
		</header>
		<div class="map">{#key name}<WineMap region={name} {wines} isDark={mood.isDark} label="Mes bouteilles sur la carte" />{/key}</div>
		<p class="legend"><i class="full"></i>AOC goûtée<i></i>À découvrir{#if wines.some(({ appellation }) => !appellation)}<span>Sans point : AOC non précisée</span>{/if}</p>

		<div class="book">
			<div class={['tabs', { stuck: isStuck }]} role="tablist" aria-label={name} tabindex="-1" bind:this={strip} onkeydown={move}>
				{#each tabs as { id, label } (id)}
					<button id="onglet-{id}" role="tab" aria-selected={tab === id} aria-controls="volet" tabindex={tab === id ? 0 : -1} onclick={() => open(id)}>{label}</button>
				{/each}
			</div>
			{#key `${name}/${tab}`}
				<div class="panel" id="volet" role="tabpanel" aria-labelledby="onglet-{tab}">
					{#if tab === 'terroir'}
						<dl class="traits">
							{#each traits as { icon, label, text } (label)}
								<div>
									<Icon name={icon} size={34} />
									<dt>{label}</dt>
									<dd>{#if text}{typeset(text)}{:else}<NoData />{/if}</dd>
								</div>
							{/each}
						</dl>
						<h2>En chiffres</h2>
						{#if guide.stats}
							<dl class="stats">
								{#each guide.stats as { kind, value, label } (kind)}
									<div><Icon name={statIcons[kind]} size={28} /><dd>{typeset(value)}</dd><dt>{label}</dt></div>
								{/each}
							</dl>
						{:else}<NoData />{/if}
						<h2>La production</h2>
						{#if guide.production}<ProductionGlasses production={guide.production} />{:else}<NoData />{/if}
						<section class="vintages">
							<h2>Millésimes</h2>
							{#if guide.vintages}
								<ul aria-label="Millésimes">{#each guide.vintages as year (year)}<li>{year}</li>{/each}</ul>
							{:else}<NoData />{/if}
						</section>
					{:else if tab === 'aoc'}
						<p class="count"><b>{guide.appellationCount ?? knownCount}</b> AOC<span>{tastedCount ? `${tastedCount} déjà ${tastedCount > 1 ? 'goûtées' : 'goûtée'}` : 'Aucune goûtée pour l’instant'}</span></p>
						<AppellationBoard {groups} />
						{#if guide.districts}
							<h2>Ses sous-régions</h2>
							<ul class="districts">{#each guide.districts as district (district)}<li>{district}</li>{/each}</ul>
						{/if}
						{#if guide.appellationShares}
							<h2>La part de chacune</h2>
							<ShareBars shares={guide.appellationShares} label="Part de chaque appellation" />
						{/if}
					{:else if tab === 'cepages'}
						{#each guide.grapeShares ?? [] as { label, shares } (label ?? '')}
							<h2>{label ?? 'Les cépages'}</h2>
							<ShareBars {shares} label="Part de chaque cépage{label ? `, ${label.toLowerCase()}` : ''}" {colorOf} {hrefOf} />
						{/each}
						{#each guide.grapes as { area, names, note } (area ?? '')}
							<h2>{area ?? 'Les cépages'}</h2>
							<ul class="grapes">
								{#each names as grape (grape)}<li><a href={hrefOf(grape)}><i style:background={colorOf(grape)}></i>{grape}</a></li>{/each}
							</ul>
							{#if note}<p class="note">{note}</p>{/if}
						{/each}
						{#if !guide.grapeShares && !guide.grapes.length}<h2>Les cépages</h2><NoData />{/if}
					{:else if tab === 'bouteilles'}
						<h2>Mes bouteilles</h2>
						{#if wines.length}
							<WineShelf {wines} label="Mes bouteilles de la région" />
						{:else}
							<p class="note">Aucune bouteille d’ici pour l’instant.</p>
							<a class="action" href="/deguster">Noter un vin</a>
						{/if}
					{:else}
						<h2>Mes arômes</h2>
						{#if aromas.length}
							<ul class="aromas" aria-label="Mes arômes">
								{#each aromas.slice(0, 6) as { id, label, count } (label)}
									<li>
										<AromaTile {id} {label} colorHex={id ? findAroma(id)!.colorHex : customColor(label)} isChosen={false} />
										<span>{count} fois</span>
									</li>
								{/each}
							</ul>
						{:else}
							<p class="note">Note un vin de cette région : ses arômes se rangeront ici.</p>
							<a class="action" href="/deguster">Noter un vin</a>
						{/if}
					{/if}
					{#if guide.source && tab !== 'bouteilles' && tab !== 'reperes'}<p class="source">Source : {guide.source}</p>{/if}
				</div>
			{/key}
		</div>

		<a class="next" href="/regions/{regionSlug(next)}"><span>Région suivante</span><strong>{next}</strong><Icon name="next" /></a>
	</article>
</PageMood>

<style>
	header {
		position: relative;
		z-index: 2;
		display: grid;
		justify-items: center;
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 4px;
	}
	header :global(a) {
		justify-self: start;
		margin-left: -10px;
	}
	h1 {
		margin-top: -4px;
		font-size: min(84px, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.5));
		line-height: 0.92;
		letter-spacing: -0.045em;
		text-align: center;
	}
	h1.long {
		margin-top: 10px;
		font-size: min(62px, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.5));
	}
	.map {
		position: relative;
		height: clamp(280px, 42svh, 390px);
	}
	.legend {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		padding: 4px 12px 18px;
		font-size: 12.500px;
		font-weight: 600;
		color: var(--text-soft);
	}
	.legend i {
		width: 8px;
		height: 8px;
		margin: 0 6px 0 14px;
		border: 1.2px solid var(--accent);
		border-radius: 50%;
	}
	.legend .full {
		background: var(--accent);
	}
	.legend span {
		margin-left: 14px;
	}
	/* Un seul onglet souligné d'un trait oblique, comme dans la dégustation ; aucun aplat. */
	.tabs {
		position: sticky;
		top: 0;
		z-index: 5;
		display: flex;
		padding: env(safe-area-inset-top) 8px 0;
	}
	/* Le fond n'apparaît que sous les onglets : le contenu s'efface en passant derrière. */
	.tabs::before {
		content: '';
		position: absolute;
		inset: 0 0 -34px;
		z-index: -1;
		background: linear-gradient(var(--solid) calc(100% - 42px), transparent);
		opacity: 0;
		pointer-events: none;
	}
	.stuck::before {
		opacity: 1;
	}
	.tabs button {
		position: relative;
		flex: 1 1 auto;
		min-height: 52px;
		padding-inline: 4px;
		font-size: 15px;
		font-weight: 600;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	.tabs button:active {
		scale: 0.94;
	}
	.tabs button::after {
		content: '';
		position: absolute;
		inset: auto 12px 8px;
		height: 3px;
		background: currentColor;
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	.tabs [aria-selected='true'] {
		font-weight: 800;
	}
	.tabs [aria-selected='true']::after {
		transform: skewX(-24deg);
	}
	.panel {
		display: grid;
		gap: 22px;
		min-height: 46svh;
		align-content: start;
		padding: 34px var(--gutter) 46px;
		animation: turn var(--motion-base) var(--motion-ease-out);
	}
	.panel > :global(*) {
		min-width: 0;
	}
	h2 {
		margin-top: 30px;
		font-size: 36px;
		letter-spacing: -0.035em;
	}
	h2:first-child {
		margin-top: 0;
	}
	.traits {
		display: grid;
		gap: 30px;
	}
	.traits div {
		display: grid;
		grid-template-columns: 34px 1fr;
		column-gap: 18px;
	}
	.traits :global(svg:first-child) {
		grid-row: 1 / 3;
		color: var(--accent);
	}
	.traits dt {
		font: 400 27px/1.1 var(--font-display);
		letter-spacing: -0.025em;
	}
	.traits dd {
		margin-top: 6px;
		line-height: 1.45;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		gap: 30px 4px;
	}
	.stats div {
		grid-column: span 2;
		display: grid;
		justify-items: center;
		text-align: center;
	}
	.stats div:nth-child(4) {
		grid-column: 2 / span 2;
	}
	.stats :global(svg) {
		color: var(--accent);
	}
	.stats dd {
		margin-top: 8px;
		font: 400 31px/1 var(--font-display);
		letter-spacing: -0.035em;
		font-variant-numeric: lining-nums;
		white-space: nowrap;
	}
	.stats dt {
		margin-top: 3px;
		font-size: 13.500px;
		font-weight: 600;
		line-height: 1.2;
	}
	/* Les millésimes, en blanc sur noir : une bande inclinée pleine largeur. */
	.vintages {
		--veil: rgb(255 255 255 / 0.13);
		--text-soft: rgb(255 255 255 / 0.82);
		display: grid;
		gap: 22px;
		margin: 26px calc(-1 * var(--gutter)) 0;
		padding: 52px var(--gutter) 54px;
		background: #000;
		color: #fff;
		clip-path: polygon(0 22px, 100% 0, 100% calc(100% - 22px), 0 100%);
	}
	.vintages h2 {
		margin: 0;
		font-size: 42px;
		text-align: center;
	}
	.vintages > :global(p) {
		justify-self: center;
	}
	.vintages ul {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 14px 10px;
		font: 400 28px/1.15 var(--font-display);
		font-variant-numeric: lining-nums tabular-nums;
		text-align: center;
	}
	.count {
		font: 400 27px/1 var(--font-display);
	}
	.count b {
		font: 400 108px/0.8 var(--font-display);
		letter-spacing: -0.06em;
		font-variant-numeric: lining-nums;
	}
	.count span {
		display: block;
		margin-top: 14px;
		font: italic 400 22px/1.2 var(--font-accent);
		color: var(--text-soft);
	}
	.districts li {
		padding-block: 11px;
		border-bottom: 1px solid var(--rule);
		font: 400 22px/1.2 var(--font-display);
	}
	.grapes a {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 52px;
		border-bottom: 1px solid var(--rule);
		font: 400 23px/1.1 var(--font-display);
	}
	.grapes i {
		width: 13px;
		height: 13px;
		border-radius: 50%;
	}
	.note {
		color: var(--text-soft);
	}
	.action {
		justify-self: start;
		padding: 14px 26px;
		border-radius: 999px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 800;
	}
	.aromas {
		--icon-size: 82px;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 26px 6px;
		text-align: center;
	}
	.aromas span {
		font-size: 13px;
	}
	.source {
		margin-top: 14px;
		font-size: 13px;
		color: var(--text-soft);
	}
	.next {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		padding: 24px var(--gutter) 30px;
		border-top: 1px solid var(--rule);
	}
	.next span {
		font: italic 400 17px/1.2 var(--font-accent);
		color: var(--text-soft);
	}
	.next strong {
		grid-row: 2;
		font: 400 40px/1.05 var(--font-display);
		letter-spacing: -0.035em;
	}
	.next :global(svg) {
		grid-area: 1 / 2 / 3 / 3;
	}
	@keyframes turn {
		from {
			opacity: 0;
			transform: translateX(18px);
		}
	}
</style>
