<script lang="ts" module>
	const tabs = [
		{ id: 'aoc', label: 'AOC' },
		{ id: 'terroir', label: 'Terroir' },
		{ id: 'cepages', label: 'Cépages' },
		{ id: 'bouteilles', label: 'Bouteilles' },
		{ id: 'reperes', label: 'Repères' }
	] as const;
	type Tab = (typeof tabs)[number]['id'];
</script>

<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import AromaTile from '#lib/components/AromaTile.svelte';
	import BackButton from '#lib/components/BackButton.svelte';
	import Icon, { type IconName } from '#lib/components/Icon.svelte';
	import NoData from '#lib/components/NoData.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import AtlasMap from '#lib/components/guide/AtlasMap.svelte';
	import PlaceList from '#lib/components/guide/PlaceList.svelte';
	import ProductionGlasses from '#lib/components/guide/ProductionGlasses.svelte';
	import ShareBars from '#lib/components/guide/ShareBars.svelte';
	import WineDots from '#lib/components/guide/WineDots.svelte';
	import WineShelf from '#lib/components/guide/WineShelf.svelte';
	import {
		appellationFacts, appellationLists, appellationPath, areaFacts, bottlesIn, placeHref, regionFacts, stepsTo
	} from '#lib/domain/atlas.ts';
	import { appellationKey } from '#lib/domain/collection.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { grapes } from '#lib/domain/grapes.ts';
	import { regionAromas, regionSlug, winesOf, type StatKind } from '#lib/domain/region-guide.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import { landPath, regionShapes } from '#lib/map/france.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import type { PageProps, Snapshot } from './$types';
	import { link } from '#lib/paths.ts';

	let { data }: PageProps = $props();

	const { name, guide, atlas, ground, place } = $derived(data);
	const isRegion = $derived(place.kind === 'region');
	const root = $derived(placeHref(name, { kind: 'region' }));
	const steps = $derived(stepsTo(name, place));
	const title = $derived(steps.at(-1)!.name);
	const parent = $derived(steps.at(-2));
	const facts = $derived(
		place.kind === 'region' ? regionFacts(atlas, guide) : place.kind === 'area' ? areaFacts(atlas, place.area) : appellationFacts(place.appellation)
	);

	const regionWines = $derived(winesOf(name, notebookState.wines));
	const wines = $derived(bottlesIn(atlas, place, regionWines).map(({ wine }) => wine));
	/** Mes bouteilles par AOC, à l'adresse de chacune. */
	const tasted = $derived.by(() => {
		const addresses = new Map(atlas.appellations.filter(({ within }) => !within).map((entry) => [appellationKey(entry.name), appellationPath(entry)]));
		const found = new Map<string, Wine[]>();
		for (const wine of regionWines) {
			const path = wine.appellation && addresses.get(appellationKey(wine.appellation));
			if (path) found.set(path, [...(found.get(path) ?? []), wine]);
		}
		return found;
	});
	const listed = $derived(place.kind === 'region' ? atlas.appellations : place.area ? appellationLists(atlas, place.area).flatMap(({ entries }) => entries) : []);
	const counted = $derived(listed.filter(({ within }) => !within));
	const tastedCount = $derived(counted.filter((entry) => tasted.has(appellationPath(entry))).length);

	/** Les AOC voisines, dans l'ordre des numéros de la carte. */
	const neighbours = $derived.by(() => {
		if (place.kind !== 'appellation') return;
		const all = appellationLists(atlas, place.area).flatMap(({ entries }) => entries);
		const at = all.indexOf(place.appellation);
		return all.length > 1 ? { previous: all.length > 2 ? all[(at - 1 + all.length) % all.length] : undefined, next: all[(at + 1) % all.length] } : undefined;
	});

	const placeNames = $derived(new Set(wines.map(({ id }) => id)));
	const notes = $derived(isRegion ? notebookState.notes : notebookState.notes.filter(({ id }) => placeNames.has(id)));
	const aromas = $derived(regionAromas(name, notes));
	const traits = $derived([
		{ icon: 'climate', label: 'Climat', text: facts.climate },
		{ icon: 'soils', label: 'Sols', text: facts.soils },
		{ icon: 'glass', label: 'Signe particulier', text: isRegion ? guide.style : facts.text }
	] as const);
	const statIcons: Record<StatKind, IconName> = { area: 'area', growers: 'growers', bottles: 'collection', organic: 'organic', export: 'export' };
	const stats = $derived(
		isRegion && guide.stats
			? guide.stats
			: facts.hectares
				? [{ kind: 'area' as const, value: facts.hectares.toLocaleString('fr-FR'), label: place.kind === 'appellation' ? 'hectares' : 'hectares, somme des AOC connues' }]
				: undefined
	);
	const production = $derived(
		isRegion
			? guide.production
			: facts.wines.length === 1
				? [{ style: facts.wines[0].style, percent: 100 }]
				: facts.wines[0]?.percent
					? facts.wines.map(({ style, percent }) => ({ style, percent: percent! }))
					: undefined
	);
	const nextRegion = $derived(regionNames[(regionNames.indexOf(name) + 1) % regionNames.length]);

	/** La taille du nom suit son plus long mot, et sa longueur entière. */
	const letters = $derived(Math.max(...title.split(/[\s-]/).map((word) => word.length), 6));

	/** La feuille recouvre le bas de la carte de cette hauteur. */
	const overlap = 34;
	let headerHeight = $state(120);
	let isHeld = $state(false);
	let tab = $state<Tab>('aoc');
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
	/** Ouvrir un lieu depuis la liste ramène à la carte : c'est elle qui bouge. */
	afterNavigate(({ from, to, type }) => {
		if (type === 'popstate' || from?.route.id !== to?.route.id || !window.scrollY) return;
		const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: isCalm ? 'instant' : 'smooth' });
	});

	const entryOf = (grape: string) => grapes.find((entry) => entry.name === grape);
	const colorOf = (grape: string) => {
		const entry = entryOf(grape);
		return !entry ? 'var(--color-grey)' : entry.color === 'red' ? 'var(--accent)' : '#cdb350';
	};
	const hrefOf = (grape: string) => {
		const entry = entryOf(grape);
		return entry && link(`/ressources/cepages/${entry.slug}`);
	};
	const kinds = { regional: 'Appellation régionale', area: 'Appellation sous-régionale', local: 'Appellation locale', 'grand-cru': 'Grand cru', cru: 'Cru' };
	const kind = $derived(
		place.kind === 'region'
			? undefined
			: place.kind === 'area'
				? 'Sous-région'
				: place.appellation.within ? `Cru de l’AOC ${place.appellation.within}` : kinds[place.appellation.level]
	);
</script>

{#snippet grapeList(names: readonly string[])}
	<ul class="grapes">
		{#each names as grape (grape)}
			<li><svelte:element this={hrefOf(grape) ? 'a' : 'span'} href={hrefOf(grape)}><i style:background={colorOf(grape)}></i>{grape}</svelte:element></li>
		{/each}
	</ul>
{/snippet}

<svelte:window onscroll={checkStuck} />
<svelte:head><title>{title} | Di.Vinalisa</title></svelte:head>

<PageMood universe="regions">
	<article>
		<div class="stage" style:--overlap="{overlap}px">
		<header bind:clientHeight={headerHeight}>
			<BackButton href={parent?.href ?? '/regions'} label={parent ? `Retour à ${parent.name}` : 'Retour à la carte'} />
			{#if parent}
				<nav class="steps" aria-label="Où je suis">
					{#each steps.slice(0, -1) as { name: step, href } (href)}<a href={link(href)} data-sveltekit-reset="false">{step}</a>{/each}
				</nav>
			{/if}
			<!-- Un nom court se tient à côté du retour, comme sur une fiche de vin ; un long passe dessous. -->
			<h1 class={{ away: isHeld, long: title.length > 7, longer: title.length > 17 || !isRegion }} style:--letters={letters}>{title}</h1>
			<!-- Où l'on est dans la France, d'un coup d'œil ; la toucher y ramène. -->
			<a class="locator" href={link('/regions')} aria-label="Toute la France">
				<svg viewBox="28 -4 520 532" aria-hidden="true">
					<path d={landPath} />
					<path class="here" d={regionShapes.find((shape) => shape.name === name)!.path} />
				</svg>
			</a>
		</header>
		{#key name}
			<AtlasMap region={name} {atlas} {ground} {place} wines={regionWines} tasted={new Set(tasted.keys())} {root} cover={{ top: headerHeight, bottom: overlap }} bind:isHeld onopen={(path) => goto(link(`${root}/${path}`), { reset: false })} />
		{/key}
		</div>
		<div class="sheet" style:--overlap="{overlap}px">
		{#if place.kind !== 'appellation'}<p class="legend"><i class="full"></i>AOC goûtée<i></i>À découvrir{#if isRegion && regionWines.some(({ appellation }) => !appellation)}<span>Sans point : AOC non précisée</span>{/if}</p>{/if}

		<section class="card" aria-label="En bref">
			{#if kind}<p class="kind">{kind}</p>{/if}
			{#if facts.text}<p class="text">{typeset(facts.text)}</p>{/if}
			{#if facts.wines.length}<WineDots wines={facts.wines} isDetailed />{/if}
			{#if facts.grapes.length}<p class="blend">{facts.grapes.slice(0, 5).join(', ')}</p>{/if}
		</section>

		{#if neighbours}
			<nav class="turn" aria-label="Appellations voisines">
				{#if neighbours.previous}<a href={link(`${root}/${appellationPath(neighbours.previous)}`)} data-sveltekit-reset="false" aria-label="Précédente, {neighbours.previous.name}"><Icon name="back" size={18} /><span>{neighbours.previous.name}</span></a>{/if}
				<a href={link(`${root}/${appellationPath(neighbours.next)}`)} data-sveltekit-reset="false" aria-label="Suivante, {neighbours.next.name}"><span>{neighbours.next.name}</span><Icon name="next" size={18} /></a>
			</nav>
		{/if}

		<div class="book">
			<div class={['tabs', { stuck: isStuck }]} role="tablist" aria-label={title} tabindex="-1" bind:this={strip} onkeydown={move}>
				{#each tabs as { id, label } (id)}
					<button id="onglet-{id}" role="tab" aria-selected={tab === id} aria-controls="volet" tabindex={tab === id ? 0 : -1} onclick={() => open(id)}>{label}</button>
				{/each}
			</div>
			{#key `${name}/${title}/${tab}`}
				<div class="panel" id="volet" role="tabpanel" aria-labelledby="onglet-{tab}">
					{#if tab === 'aoc'}
						{#if place.kind === 'appellation'}
							<h2>{place.area ? place.area.name : 'Toute la région'}</h2>
						{:else}
							<p class="count"><b>{counted.length || listed.length}</b> {counted.length ? 'AOC' : 'crus'}<span>{tastedCount ? `${tastedCount} déjà ${tastedCount > 1 ? 'goûtées' : 'goûtée'}` : 'Aucune goûtée pour l’instant'}</span></p>
						{/if}
						<PlaceList {atlas} {place} {root} {tasted} />
						{#if isRegion}
							{#each guide.appellations.flatMap(({ note }) => note ?? []) as note (note)}<p class="note">{note}</p>{/each}
							{#if guide.appellationShares}
								<h2>La part de chacune</h2>
								<ShareBars shares={guide.appellationShares} label="Part de chaque appellation" />
							{/if}
						{/if}
					{:else if tab === 'terroir'}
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
						{#if stats}
							<dl class={['stats', { single: stats.length === 1 }]}>
								{#each stats as { kind: stat, value, label } (stat)}
									<div><Icon name={statIcons[stat]} size={28} /><dd>{typeset(value)}</dd><dt>{label}</dt></div>
								{/each}
							</dl>
						{:else}<NoData />{/if}
						<h2>La production</h2>
						{#if production}<ProductionGlasses {production} />
						{:else if facts.wines.length && !isRegion}<WineDots wines={facts.wines} isDetailed />
						{:else}<NoData />{/if}
						<section class="vintages">
							<h2>Millésimes</h2>
							{#if guide.vintages}
								<ul aria-label="Millésimes">{#each guide.vintages as year (year)}<li>{year}</li>{/each}</ul>
								{#if !isRegion}<p>Les grandes années de la région : {name}</p>{/if}
							{:else}<NoData />{/if}
						</section>
					{:else if tab === 'cepages'}
						{#if isRegion}
							{#each guide.grapeShares ?? [] as { label, shares } (label ?? '')}
								<h2>{label ?? 'Les cépages'}</h2>
								<ShareBars {shares} label="Part de chaque cépage{label ? `, ${label.toLowerCase()}` : ''}" {colorOf} {hrefOf} />
							{/each}
							{#each guide.grapes as { area, names, note } (area ?? '')}
								<h2>{area ?? 'Les cépages'}</h2>
								{@render grapeList(names)}
								{#if note}<p class="note">{note}</p>{/if}
							{/each}
						{/if}
						{#if !isRegion || (!guide.grapeShares && !guide.grapes.length)}
							<h2>Les cépages</h2>
							{#if facts.grapes.length}{@render grapeList(facts.grapes)}{:else}<NoData />{/if}
						{/if}
					{:else if tab === 'bouteilles'}
						<h2>Mes bouteilles</h2>
						{#if wines.length}
							<WineShelf {wines} label="Mes bouteilles de la région" />
						{:else}
							<p class="note">Aucune bouteille d’ici pour l’instant.</p>
							<a class="action" href={link('/deguster')}>Noter un vin</a>
						{/if}
					{:else}
						<h2>Mes arômes</h2>
						{#if aromas.length}
							<ul class="aromas" aria-label="Mes arômes">
								{#each aromas.slice(0, 6) as { id, label, count } (label)}
									<li>
										<AromaTile {id} {label} isChosen={false} />
										<span>{count} fois</span>
									</li>
								{/each}
							</ul>
						{:else}
							<p class="note">Note un vin d’ici : ses arômes se rangeront dans cette page.</p>
							<a class="action" href={link('/deguster')}>Noter un vin</a>
						{/if}
					{/if}
				</div>
			{/key}
			<p class="source">
				{#if isRegion && guide.source}Fiche : {guide.source}.{/if}
				{#if name === 'Loire'}Textes : « Trouver la Loire », Di.Vinalisa. {/if}Vignes et contours simplifiés d’après l’INAO, novembre 2026. Communes et départements : IGN.
				Terroirs et surfaces : Wikipédia (CC BY-SA). Cours d’eau : Sandre. Une carte pour se repérer, pas un document officiel.
			</p>
		</div>

		<a class="next" href={link(`/regions/${regionSlug(nextRegion)}`)}><span>Région suivante</span><strong>{nextRegion}</strong><Icon name="next" /></a>
		</div>
	</article>
</PageMood>

<style>
	/* La carte occupe tout le haut de l'écran, titre compris : elle ne s'arrête nulle part. */
	.stage {
		position: relative;
		height: clamp(440px, 66svh, 600px);
	}
	/* Le reste glisse dessus, comme une feuille au bord oblique. */
	.sheet {
		position: relative;
		z-index: 3;
		margin-top: calc(-1 * var(--overlap));
		padding-top: calc(var(--overlap) + 4px);
		background: var(--solid);
		clip-path: polygon(0 var(--overlap), 100% 0, 100% 100%, 0 100%);
	}
	header {
		position: absolute;
		inset: 0 0 auto;
		z-index: 2;
		pointer-events: none;
		display: grid;
		justify-items: center;
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 4px;
	}
	header :global(a) {
		justify-self: start;
		margin-left: -10px;
	}
	h1 {
		color: var(--title);
		margin-top: -4px;
		font-size: min(84px, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.5));
		line-height: 0.92;
		letter-spacing: -0.045em;
		text-align: center;
	}
	/* La carte prise en main, le titre s'efface devant elle. */
	h1 {
		transition: opacity var(--motion-base);
	}
	h1.away {
		opacity: 0;
	}
	h1.long {
		margin-top: 10px;
		font-size: min(62px, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.5));
	}
	.longer {
		--letters: 9;
		font-size: clamp(32px, 11vw, 46px) !important;
	}
	.steps {
		position: absolute;
		top: calc(27px + env(safe-area-inset-top));
		left: 68px;
		display: flex;
		font-size: 14px;
		font-weight: 700;
	}
	.steps a {
		position: relative;
		margin: 0;
		padding: 2px 9px 2px 0;
	}
	.steps a::before {
		content: '';
		position: absolute;
		inset: -13px 0;
	}
	.steps a:not(:last-child)::after {
		content: '/';
		padding-left: 9px;
		opacity: 0.5;
	}
	header :global(a) {
		pointer-events: auto;
	}
	.locator {
		position: absolute;
		top: calc(12px + env(safe-area-inset-top));
		right: 14px;
		width: 54px;
	}
	.locator path {
		fill: #fff;
		stroke: #b98a84;
		stroke-width: 7;
		stroke-linejoin: round;
	}
	.locator .here {
		fill: var(--color-wine);
		stroke: var(--color-wine);
	}
	/* L'essentiel du lieu, toujours sous la carte, à chaque niveau. */
	.card {
		display: grid;
		gap: 14px;
		padding: 6px var(--gutter) 20px;
	}
	.kind {
		font-weight: 800;
		font-size: 14px;
		color: var(--accent);
		margin-bottom: -8px;
	}
	.text {
		font: 400 21px/1.3 var(--font-display);
		letter-spacing: -0.01em;
		text-wrap: pretty;
	}
	.blend {
		font: italic 400 18px/1.3 var(--font-accent);
	}
	.turn {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 0 var(--gutter) 12px;
	}
	.turn a {
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: 46px;
		min-width: 0;
		font-size: 14px;
		font-weight: 700;
	}
	.turn a:last-child {
		margin-left: auto;
		text-align: right;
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
	.stats.single div {
		grid-column: 1 / -1;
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
		font-size: 14px;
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
	.grapes :is(a, span) {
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
		padding: 0 var(--gutter) 30px;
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
