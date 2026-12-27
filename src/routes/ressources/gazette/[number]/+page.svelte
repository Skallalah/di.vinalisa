<script lang="ts">
	import BottleStage from '#lib/components/BottleStage.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import IssueCover from '#lib/components/gazette/IssueCover.svelte';
	import WineMap from '#lib/components/guide/WineMap.svelte';
	import WineShop from '#lib/components/library/WineShop.svelte';
	import { universes } from '#lib/design/universes.ts';
	import { formatGrapes, formatPrice } from '#lib/domain/format.ts';
	import { wineGroups } from '#lib/domain/gazette.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import type { PageProps, Snapshot } from './$types';
	import { link } from '#lib/paths.ts';

	/** Un carnet se feuillette : une page par idée, un doigt pour tourner. */
	let { data }: PageProps = $props();
	const { issue } = $derived(data);
	const groups = $derived(wineGroups(issue));
	const served = $derived(groups.flatMap(({ title, wines }) => wines.map((entry) => ({ ...entry, title }))));
	const pageNames = $derived(['Couverture', 'La soirée', 'Les régions', ...served.map(({ wine }) => wine.title), 'À toi de goûter', 'Où les retrouver']);

	let pager: HTMLElement;
	let current = $state(0);
	const widthOf = () => pager.clientWidth || 1;
	function turnTo(index: number) {
		const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
		pager.scrollTo({ left: index * widthOf(), behavior });
	}
	/** Au retour d'une bouteille, le carnet est ouvert à la même page. */
	export const snapshot: Snapshot<number> = {
		capture: () => current,
		restore: (index) => requestAnimationFrame(() => pager.scrollTo({ left: index * widthOf(), behavior: 'instant' }))
	};

	const factsOf = (wine: Wine) =>
		[
			['Région', wine.region],
			['Cépage', formatGrapes(wine.grapes)],
			['Année', wine.vintage],
			['AOC', wine.appellation ?? wine.designation],
			['Domaine', wine.estate],
			['Vigneron', wine.winemaker]
		].filter(([, value]) => value);
</script>

<svelte:head><title>Carnet n° {issue.number} | Di.Vinalisa</title></svelte:head>

<div class="reader">
	<LivingGradient palette={universes.gazette.palette} />
	<header class={{ dark: current > 0 }}>
		<a href={link('/ressources/gazette')} aria-label="Fermer le carnet"><Icon name="close" /></a>
		<ol aria-label="Pages">
			{#each pageNames as name, index (index)}
				<li><button aria-label="Page {index + 1} : {name}" aria-current={index === current ? 'page' : undefined} onclick={() => turnTo(index)}></button></li>
			{/each}
		</ol>
	</header>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex : une zone qui défile doit pouvoir se parcourir au clavier. -->
	<div class="pager" role="region" aria-label="Carnet de dégustation numéro {issue.number}" tabindex="0" bind:this={pager} onscroll={() => (current = Math.round(pager.scrollLeft / widthOf()))}>
		<section class="cover"><h1 class="visually-hidden">Carnet de dégustation n° {issue.number}</h1><IssueCover {issue} /></section>

		<section class="evening">
			<h2>Dégustation n° {issue.number}<em>les bouteilles</em></h2>
			{#if issue.photo}
				<img src={link(issue.photo)} alt="Les bouteilles de la soirée, côte à côte" />
			{:else}
				<div class="lineup">{#each issue.wines as { wine } (wine.id)}<div><BottleStage {wine} /></div>{/each}</div>
			{/if}
			<ul>
				<li><Icon name="growers" /><b>{issue.guestCount}</b> convives</li>
				<li><Icon name="collection" /><b>{issue.wines.length}</b> vins</li>
				<li><b>{issue.shareEuros} €</b> chacun</li>
			</ul>
			<ol>{#each served as { wine }, index (wine.id)}<li><b>{index + 1}</b>{wine.title}{#if wine.estate && wine.estate !== wine.title}<span>, {wine.estate}</span>{/if}</li>{/each}</ol>
		</section>

		<section class="regions">
			<h2>Les régions<em>des vins dégustés</em></h2>
			<div class="map"><WineMap wines={issue.wines.map(({ wine }) => wine)} label="Les vins sur la carte" isDark size={{ width: 30, height: 76 }} /></div>
			<p>{issue.regions.join(', ')}</p>
		</section>

		{#each served as { wine, isFavorite, title }, index (wine.id)}
			<section class={['wine', { mirrored: index % 2 }]}>
				<h2>{title}</h2>
				<div class="bottle"><BottleStage {wine} /></div>
				<div class="words">
					<p class="number">{index + 1}{#if isFavorite}<span role="img" aria-label="Coup de cœur de la soirée"><Icon name="medal" size={44} /></span>{/if}</p>
					<h3>{wine.title}</h3>
					<dl>
						{#each factsOf(wine) as [label, value] (label)}<div><dt>{label}</dt><dd>{value}</dd></div>{/each}
					</dl>
					{#if wine.priceEuros}<p class="price">{formatPrice(wine.priceEuros)}</p>{/if}
					<a href={link(`/collection/${wine.id}`)}>Voir la fiche<span class="visually-hidden"> de {wine.title}</span></a>
				</div>
			</section>
		{/each}

		<section class="try">
			<h2>À toi de goûter<em>la robe, puis ta fiche</em></h2>
			<nav aria-label="À toi de goûter">
				<a href={link('/ressources/robe-des-blancs')}>La robe des blancs<Icon name="next" /></a>
				<a href={link('/ressources/robe-des-rouges')}>La robe des rouges<Icon name="next" /></a>
				<a href={link('/deguster')}>Remplir une fiche<Icon name="next" /></a>
			</nav>
			<p><Icon name="medal" size={30} />La médaille marque les vins préférés de la dégustation.</p>
		</section>

		<section class="shop">
			<h2>Où les retrouver<em>Julhès Saint-Martin</em></h2>
			<div><WineShop /></div>
		</section>
	</div>
</div>

<style>
	.reader {
		position: relative;
		height: calc(100svh - var(--tab-bar-height));
		min-height: 520px;
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
		color: #fff;
		overflow: hidden;
	}
	/* L'en-tête est noir sur la couverture, blanc ensuite : le contour de focus le suit. */
	header :focus-visible {
		outline-color: currentColor;
	}
	.pager :global(:focus-visible) {
		outline-color: #fff;
	}
	header {
		position: absolute;
		inset: 0 0 auto;
		z-index: 3;
		display: flex;
		align-items: center;
		padding: calc(6px + env(safe-area-inset-top)) var(--gutter) 0 8px;
		color: #000;
		transition: color var(--motion-base);
	}
	.dark {
		color: #fff;
	}
	header a {
		flex: none;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
	}
	header ol {
		flex: 1;
		display: flex;
	}
	header li {
		flex: 1;
	}
	header button {
		position: relative;
		width: 100%;
		height: 44px;
	}
	header button::after {
		content: '';
		position: absolute;
		inset: 21px 1.500px auto;
		height: 2.500px;
		background: currentColor;
		opacity: 0.28;
		transition: opacity var(--motion-base);
	}
	header [aria-current]::after {
		opacity: 1;
	}
	.pager {
		position: relative;
		display: flex;
		height: 100%;
		overflow: auto hidden;
		overscroll-behavior-x: contain;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	section {
		position: relative;
		flex: 0 0 100%;
		height: 100%;
		padding: calc(62px + env(safe-area-inset-top)) var(--gutter) calc(20px + var(--bottom-height) - var(--tab-bar-height));
		overflow: hidden;
		scroll-snap-align: start;
		scroll-snap-stop: always;
		view-timeline: --page inline;
	}
	.cover {
		padding: 0;
		container-type: size;
	}
	.cover :global(.cover) {
		padding-top: calc(66px + env(safe-area-inset-top));
	}
	h2 {
		font: italic 800 clamp(27px, 8.200vw, 38px)/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	em {
		display: block;
		margin-top: 2px;
		font: italic 400 26px/1.1 var(--font-accent);
		letter-spacing: 0;
		text-transform: none;
	}
	.evening,
	.regions,
	.shop {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.evening img {
		clip-path: polygon(0 18px, 100% 0, 100% calc(100% - 18px), 0 100%);
	}
	.evening img,
	.lineup {
		flex: 0 1 auto;
		width: calc(100% + 2 * var(--gutter));
		max-width: none;
		min-height: 0;
		margin-inline: calc(-1 * var(--gutter));
		object-fit: cover;
	}
	.lineup {
		display: flex;
		flex-shrink: 0;
		justify-content: center;
	}
	.lineup div {
		position: relative;
		flex: 0 0 13.700%;
		height: calc(min(100vw, var(--page-width)) * 0.49);
	}
	.evening ul {
		display: flex;
		justify-content: space-between;
	}
	.evening ol {
		font: 400 17px/1.45 var(--font-display);
	}
	.evening ol li {
		display: block;
		overflow: hidden;
		font-weight: 400;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.evening ol b {
		display: inline-block;
		width: 24px;
		font-size: inherit;
	}
	.evening ol span {
		color: rgb(255 255 255 / 0.8);
	}
	.evening li {
		display: flex;
		align-items: center;
		gap: 6px;
		font-weight: 600;
	}
	.evening b {
		font: 400 30px/1 var(--font-display);
		font-variant-numeric: lining-nums;
	}
	.map {
		position: relative;
		flex: 1;
		min-height: 0;
		margin-inline: calc(-1 * var(--gutter));
	}
	.regions p {
		font: 400 21px/1.25 var(--font-display);
	}
	.wine h2 {
		font: italic 400 25px/1.1 var(--font-accent);
		letter-spacing: 0;
		text-transform: none;
	}
	.bottle {
		position: absolute;
		inset: calc(112px + env(safe-area-inset-top)) auto calc(26px + var(--bottom-height) - var(--tab-bar-height)) 0;
		width: 45%;
	}
	/* La lumière d'une lampe derrière chaque bouteille. */
	.bottle::before {
		content: '';
		position: absolute;
		inset: 0 -45%;
		background: radial-gradient(closest-side, rgb(255 206 170 / 0.24), transparent);
	}
	.bottle > :global(*) {
		position: absolute;
		top: 50%;
		left: 50%;
		height: min(100%, min(100vw, var(--page-width)) * 1.42);
		translate: -50% -50%;
	}
	.words {
		position: absolute;
		inset: calc(112px + env(safe-area-inset-top)) 16px calc(20px + var(--bottom-height) - var(--tab-bar-height)) 48%;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}
	.mirrored .bottle {
		left: 55%;
	}
	.mirrored .words {
		right: 47%;
		left: var(--gutter);
	}
	.number {
		display: flex;
		align-items: center;
		gap: 8px;
		font: 800 74px/0.9 var(--font-ui);
		letter-spacing: -0.05em;
	}
	.number span {
		display: grid;
		animation: none;
	}
	h3 {
		margin-top: 12px;
		font-size: clamp(27px, 7.800vw, 36px);
		line-height: 1;
		letter-spacing: -0.03em;
		overflow-wrap: break-word;
	}
	dl {
		display: grid;
		gap: 7px;
		margin-top: 16px;
		font-size: 15px;
		line-height: 1.25;
	}
	dt {
		font-size: 13px;
		color: rgb(255 255 255 / 0.8);
	}
	dd {
		font-weight: 600;
	}
	.price {
		margin-top: 14px;
		font: 400 32px/1 var(--font-display);
		letter-spacing: -0.02em;
		font-variant-numeric: lining-nums;
	}
	.words a {
		align-self: flex-start;
		display: grid;
		align-items: center;
		min-height: 44px;
		margin-top: 8px;
		font-weight: 700;
		text-decoration: underline 1.500px;
		text-underline-offset: 5px;
	}
	.try nav {
		margin-top: 34px;
	}
	.try nav a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 74px;
		border-bottom: 1px solid rgb(255 255 255 / 0.26);
		font: 400 27px/1.1 var(--font-display);
		letter-spacing: -0.025em;
	}
	.try > p {
		display: flex;
		align-items: center;
		gap: 14px;
		margin-top: 30px;
		color: rgb(255 255 255 / 0.8);
	}
	.shop > div {
		display: grid;
		gap: 10px;
		overflow-y: auto;
		scrollbar-width: none;
	}
	.shop :global(h2) {
		margin-top: 0;
	}
	/* Petits écrans : les mêmes informations, plus serrées. */
	@media (max-height: 700px) {
		.words,
		.bottle {
			top: calc(92px + env(safe-area-inset-top));
		}
		.words {
			bottom: calc(6px + var(--bottom-height) - var(--tab-bar-height));
		}
		.number {
			font-size: 50px;
		}
		h3 {
			margin-top: 6px;
			font-size: 25px;
		}
		dl {
			gap: 3px;
			margin-top: 9px;
			font-size: 14px;
			line-height: 1.2;
		}
		.price {
			margin-top: 8px;
			font-size: 26px;
		}
		.words a {
			margin-top: 0;
		}
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.bottle {
				animation: turn linear both;
				animation-timeline: --page;
			}
			.number {
				animation: follow linear both;
				animation-timeline: --page;
			}
		}
	}
	@keyframes turn {
		from {
			transform: translateX(34vw) rotate(9deg);
		}
		50% {
			transform: none;
		}
		to {
			transform: translateX(-34vw) rotate(-9deg);
		}
	}
	@keyframes follow {
		from {
			transform: translateX(70px);
		}
		50% {
			transform: none;
		}
		to {
			transform: translateX(-70px);
		}
	}
</style>
