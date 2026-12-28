<script lang="ts" module>
	const tabs = [
		{ id: 'terroir', label: 'Terroir' },
		{ id: 'cepages', label: 'Cépages' },
		{ id: 'aoc', label: 'AOC' },
		{ id: 'bouteilles', label: 'Bouteilles' },
		{ id: 'marqueurs', label: 'Marqueurs' }
	] as const;
	type Tab = (typeof tabs)[number]['id'];
</script>

<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import BackButton from '#lib/components/BackButton.svelte';
	import GrapeBunch, { type BunchGrape } from '#lib/components/GrapeBunch.svelte';
	import Icon, { type IconName } from '#lib/components/Icon.svelte';
	import NoData from '#lib/components/NoData.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import AtlasMap from '#lib/components/guide/AtlasMap.svelte';
	import MarkerBoard from '#lib/components/guide/MarkerBoard.svelte';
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
	import { markersOf } from '#lib/domain/grape-aromas.ts';
	import { placeGrapes, type PlaceGrapes } from '#lib/domain/place-grapes.ts';
	import { winesOf, type StatKind } from '#lib/domain/region-guide.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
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
	/** Les adresses des AOC où j'ai goûté un vin. */
	const tasted = $derived.by(() => {
		const addresses = new Map(atlas.appellations.filter(({ within }) => !within).map((entry) => [appellationKey(entry.name), appellationPath(entry)]));
		return new Set(regionWines.flatMap(({ appellation }) => (appellation && addresses.get(appellationKey(appellation))) || []));
	});
	const listed = $derived(place.kind === 'region' ? atlas.appellations : place.area ? appellationLists(atlas, place.area).flatMap(({ entries }) => entries) : []);
	const counted = $derived(listed.filter(({ within }) => !within));
	const placeWines = $derived(new Set(wines.map(({ id }) => id)));
	const notes = $derived(notebookState.notes.filter(({ id }) => placeWines.has(id)));

	const vines = $derived(placeGrapes(name, place, facts, wines));
	const toBunch = ({ list }: PlaceGrapes): BunchGrape[] => {
		const largest = Math.max(...list.map(({ percent = 0 }) => percent));
		return list.map(({ slug, name, count, percent }) => ({
			slug, name, count, detail: percent ? `${percent} %` : undefined, weight: largest ? (percent ?? 0) / largest : undefined
		}));
	};
	const bunches = $derived({ red: toBunch(vines.red), white: toBunch(vines.white) });
	/** La grappe s'ouvre sur la couleur qui domine ici, puis garde celle que j'ai choisie. */
	let pickedColor = $state<WineColor>();
	const partOf = (style: string) => facts.wines.find((wine) => wine.style === style)?.percent ?? 0;
	const isMostlyWhite = $derived(!vines.red.list.length || (vines.white.list.length > 0 && (partOf('white') > partOf('red') || facts.wines[0]?.style === 'white')));
	const grapeColor = $derived<WineColor>(pickedColor ?? (isMostlyWhite ? 'white' : 'red'));
	const markers = $derived({ red: markersOf(vines.red.list, 'red', notes, name), white: markersOf(vines.white.list, 'white', notes, name) });
	const shelves = [
		{ type: 'red', title: 'Rouges' },
		{ type: 'white', title: 'Blancs' },
		{ type: 'sparkling', title: 'Effervescents' }
	] as const;
	/** La phrase de la Gazette sur une sous-région, ou sur toute la région. */
	const noteOf = (area?: string) => {
		const found = guide.appellations.filter(({ note, area: at }) => note && (area ? at === area : !atlas.areas.some(({ name }) => name === at)));
		return found.map(({ note }) => note).join(' ') || undefined;
	};
	const traits = $derived([
		{ icon: 'climate', label: 'Climat', text: facts.climate },
		{ icon: 'soils', label: 'Sols', text: facts.soils }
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

	/** La taille du nom suit son plus long mot, et sa longueur entière. */
	const letters = $derived(Math.max(...title.split(/[\s-]/).map((word) => word.length), 6));

	/** La feuille recouvre le bas de la carte de cette hauteur. */
	const overlap = 34;
	let headerHeight = $state(120);
	let isHeld = $state(false);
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
	/** Ouvrir un lieu depuis la liste ramène à la carte : c'est elle qui bouge. */
	afterNavigate(({ from, to, type }) => {
		if (type === 'popstate' || from?.route.id !== to?.route.id || !window.scrollY) return;
		const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: isCalm ? 'instant' : 'smooth' });
	});

</script>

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
			<AtlasMap region={name} {atlas} {ground} {place} wines={regionWines} {tasted} {root} cover={{ top: headerHeight, bottom: overlap }} bind:isHeld onopen={(path) => goto(link(`${root}/${path}`), { reset: false })} />
		{/key}
		</div>
		<div class="sheet" style:--overlap="{overlap}px">
		{#if facts.wines.length}<div class="wines"><WineDots wines={facts.wines} isDetailed /></div>{/if}

		<div class="book">
			<div class={['tabs', { stuck: isStuck }]} role="tablist" aria-label={title} tabindex="-1" bind:this={strip} onkeydown={move}>
				{#each tabs as { id, label } (id)}
					<button id="onglet-{id}" role="tab" aria-selected={tab === id} aria-controls="volet" tabindex={tab === id ? 0 : -1} onclick={() => open(id)}>{label}</button>
				{/each}
			</div>
			{#key `${name}/${title}/${tab}`}
				<div class="panel" id="volet" role="tabpanel" aria-labelledby="onglet-{tab}">
					{#if tab === 'terroir'}
						<h2>En chiffres</h2>
						{#if stats}
							<dl class={['stats', { single: stats.length === 1 }]}>
								{#each stats as { kind: stat, value, label } (stat)}
									<div><Icon name={statIcons[stat]} size={28} /><dd>{typeset(value)}</dd><dt>{label}</dt></div>
								{/each}
							</dl>
						{:else}<NoData />{/if}
						<h2>La production</h2>
						{#if production ?? facts.wines.length}<ProductionGlasses production={production ?? facts.wines} />{#if !production && !facts.wines.some(({ percent }) => percent)}<p class="unknown">Les parts ne sont pas connues</p>{/if}{:else}<NoData />{/if}
						<dl class="traits">
							{#each traits as { icon, label, text } (label)}
								<div>
									<Icon name={icon} size={34} />
									<dt>{label}</dt>
									<dd>{#if text}{typeset(text)}{:else}<NoData />{/if}</dd>
								</div>
							{/each}
						</dl>
						<section class="vintages">
							<h2>Millésimes</h2>
							{#if guide.vintages}
								<ul aria-label="Millésimes">{#each guide.vintages as year (year)}<li>{year}</li>{/each}</ul>
								{#if !isRegion}<p>Les grandes années de la région : {name}</p>{/if}
							{:else}<NoData />{/if}
						</section>
					{:else if tab === 'cepages'}
						{#if vines.red.list.length || vines.white.list.length}
							<GrapeBunch
								grapes={bunches}
								bind:color={() => grapeColor, (next) => (pickedColor = next)}
								sizeMeaning={vines[grapeColor].list.some(({ percent }) => percent)
									? vines[grapeColor].isShareOfColor
										? `Plus il est gros, plus il pèse dans les ${grapeColor === 'red' ? 'rouges' : 'blancs'}`
										: 'Plus il est gros, plus il est planté ici'
									: undefined}
							/>
						{:else}<NoData />{/if}
					{:else if tab === 'aoc'}
						{#if place.kind === 'appellation'}
							<h2>{place.area ? place.area.name : 'AOC régionales'}</h2>
						{:else}
							<p class="count"><b>{counted.length || listed.length}</b> {counted.length ? 'AOC' : 'crus'}</p>
						{/if}
						{#if !isRegion && facts.text}<p class="text">{typeset(facts.text)}</p>{/if}
						<PlaceList {atlas} {place} {root} {tasted} {noteOf} />
						{#if isRegion && guide.appellationShares}
							<h2>La part de chacune</h2>
							<ShareBars shares={guide.appellationShares} label="Part de chaque appellation" />
						{/if}
					{:else if tab === 'bouteilles'}
						{#each shelves.map((shelf) => ({ ...shelf, own: wines.filter(({ type }) => type === shelf.type) })) as { type, title: shelf, own } (type)}
							<section class="shelf">
								<h2>{shelf}</h2>
								{#if own.length}<WineShelf wines={own} label="Mes bouteilles, {shelf.toLowerCase()}" isSmall />{:else}<p>Pas de bouteille</p>{/if}
							</section>
						{/each}
					{:else}
						<MarkerBoard {markers} />
					{/if}
				</div>
			{/key}
		</div>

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
		stroke: #a8968a;
		stroke-width: 7;
		stroke-linejoin: round;
	}
	.locator .here {
		fill: var(--color-wine);
		stroke: var(--color-wine);
	}
	/* Ses couleurs de vin, juste sous la carte. */
	.wines {
		display: grid;
		justify-content: center;
		padding: 10px var(--gutter) 20px;
	}
	.text {
		font: italic 400 18px/1.35 var(--font-accent);
		text-wrap: pretty;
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
		margin-top: 34px;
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
	.unknown {
		text-align: center;
		font: italic 400 16px/1.25 var(--font-accent);
		color: var(--text-soft);
	}
	/* Une rangée par couleur de vin, posée sur son filet. */
	.shelf {
		display: grid;
		gap: 16px;
		min-width: 0;
		padding-bottom: 22px;
		border-bottom: 1px solid var(--rule);
	}
	.shelf:last-child {
		border: 0;
	}
	.shelf h2 {
		margin: 0;
		font-size: 30px;
	}
	.shelf p {
		padding-block: 14px;
		font: italic 400 19px/1.2 var(--font-accent);
		color: var(--text-soft);
	}
	@keyframes turn {
		from {
			opacity: 0;
			transform: translateX(18px);
		}
	}
</style>
