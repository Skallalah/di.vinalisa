<script lang="ts">
	import AromaTile, { customColor } from '#lib/components/AromaTile.svelte';
	import FranceMap from '#lib/components/FranceMap.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import ShareBars from '#lib/components/guide/ShareBars.svelte';
	import WineShelf from '#lib/components/guide/WineShelf.svelte';
	import { wineMoods } from '#lib/design/palettes.ts';
	import { findAroma } from '#lib/domain/aromas.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { sheets } from '#lib/domain/library.ts';
	import { isDocumented, regionAromas, regionSlug, winesOf } from '#lib/domain/region-guide.ts';
	import { regionPhotos } from '#lib/domain/region-photos.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const { name, guide } = $derived(data);
	/** Le nom prend toute la largeur : sa taille suit son mot le plus long. */
	const letters = $derived(Math.max(...name.split('-').map((word) => word.length)));
	const mood = $derived(wineMoods[guide.mood]);
	const photo = $derived(regionPhotos[name]);
	const wines = $derived(winesOf(name, notebookState.wines));
	const aromas = $derived(regionAromas(name, notebookState.notes));
	const known = $derived(new Set(wines.map(({ appellation }) => appellation?.toLowerCase())));
	const documented = regionNames.filter(isDocumented);
	const next = $derived(documented[(documented.indexOf(name) + 1) % documented.length]);
	let current = $state('');
	const sheetOf = (grape: string) => sheets.find((sheet) => sheet.grape === grape);

	const chapters = $derived([
		{ id: 'terroir', label: 'Terroir', isShown: guide.facts.length > 0 || !!guide.stats },
		{ id: 'aoc', label: 'AOC', isShown: guide.appellations.length > 0 },
		{ id: 'cepages', label: 'Cépages', isShown: true },
		{ id: 'bouteilles', label: 'Bouteilles', isShown: true },
		{ id: 'reperes', label: 'Repères', isShown: true }
	].filter(({ isShown }) => isShown));

	/** Le chapitre lu est celui qui traverse le haut de l'écran. */
	$effect(() => {
		void name;
		current = '';
		const observer = new IntersectionObserver(
			(entries) => {
				for (const { isIntersecting, target } of entries) if (isIntersecting) current = target.id;
			},
			{ rootMargin: '-30% 0px -69% 0px' }
		);
		for (const { id } of chapters) observer.observe(document.getElementById(id)!);
		return () => observer.disconnect();
	});
</script>

<svelte:head><title>{name} | Di.Vinalisa</title></svelte:head>

<article style:--mood-text={mood.textColor} style:--on-badge={mood.isDark ? 'var(--color-wine)' : '#fff'}>
	<header class={{ pictured: photo }} style:color={photo ? '#fff' : mood.textColor}>
		{#if photo}
			<img src={photo.path} alt={photo.description} />
		{:else}
			<LivingGradient palette={mood.palette} />
			<div class="map"><FranceMap selected={[name]} tasted={new Set()} isDark={mood.isDark} /></div>
		{/if}
		<a class="back" href="/regions" aria-label="Retour à la carte"><Icon name="back" /></a>
		<div class="title">
			<h1 style:--letters={letters}>{name}</h1>
			<p>{typeset(guide.summary)}</p>
		</div>
		{#if photo}<small>Photo : {photo.credit}</small>{/if}
	</header>

	<nav aria-label="Chapitres">
		{#each chapters as { id, label } (id)}<a href="#{id}" aria-current={current === id ? 'true' : undefined}>{label}</a>{/each}
	</nav>

	{#if guide.facts.length || guide.stats}
		<section id="terroir">
			<h2>Le terroir</h2>
			{#if guide.facts.length}
				<dl class="facts">
					{#each guide.facts as { label, text } (label)}<div><dt>{label}</dt><dd>{typeset(text)}</dd></div>{/each}
				</dl>
			{/if}
			{#if guide.stats}
				<dl class="stats">
					{#each guide.stats as { value, label } (label)}<div><dd>{typeset(value)}</dd><dt>{label}</dt></div>{/each}
				</dl>
			{/if}
			{#if guide.production}
				<h3>Ce qu’on y produit</h3>
				<ShareBars shares={guide.production} label="Répartition de la production" />
			{/if}
			{#if guide.vintages}
				<h3>Les millésimes cités</h3>
				<ul class="years" aria-label="Millésimes">
					{#each guide.vintages as year (year)}<li>{year}</li>{/each}
				</ul>
			{/if}
		</section>
	{/if}

	{#if guide.appellations.length}
		<section id="aoc" class="tinted">
			<LivingGradient palette={mood.palette} />
			<h2>Les appellations</h2>
			{#each guide.appellations as { area, names, note }, index (index)}
				<div class="area">
					{#if area}<h3>{area}</h3>{/if}
					<ul class="words" aria-label={area ?? 'Appellations'}>
						{#each names as appellation (appellation)}
							<li class={{ known: known.has(appellation.toLowerCase()) }}>
								{appellation}{#if known.has(appellation.toLowerCase())}<small>goûtée</small>{/if}
							</li>
						{/each}
					</ul>
					{#if note}<p>{note}</p>{/if}
				</div>
			{/each}
			{#if guide.appellationShares}
				<h3>La part de chacune</h3>
				<ShareBars shares={guide.appellationShares} label="Part de chaque appellation" />
			{/if}
		</section>
	{/if}

	<section id="cepages">
		<h2>Les cépages</h2>
		{#each guide.grapes as { area, names, note }, index (index)}
			<div class="area">
				{#if area}<h3>{area}</h3>{/if}
				<ul class="words grapes" aria-label={area ?? 'Cépages'}>
					{#each names as grape (grape)}
						<li>{#if sheetOf(grape)}<a href="/ressources/{sheetOf(grape)?.slug}">{grape}</a>{:else}{grape}{/if}</li>
					{/each}
				</ul>
				{#if note}<p>{note}</p>{/if}
			</div>
		{/each}
		{#if guide.grapeShares}
			<ShareBars shares={guide.grapeShares} label="Part de chaque cépage" />
			<p class="aside">Parts reprises telles que publiées.</p>
		{/if}
	</section>

	<section id="bouteilles" class="night">
		<h2>Tes bouteilles</h2>
		{#if wines.length}
			<WineShelf {wines} label="Mes bouteilles de la région" />
		{:else}
			<p class="empty">Aucune bouteille d’ici pour l’instant.</p>
			<a class="action" href="/deguster">Noter un vin</a>
		{/if}
	</section>

	<section id="reperes">
		<h2>Tes repères</h2>
		{#if aromas.length}
			<p>Les arômes que tu as notés dans cette région.</p>
			<ul class="aromas" aria-label="Mes arômes">
				{#each aromas.slice(0, 6) as { id, label, count } (label)}
					<li>
						<AromaTile {id} {label} colorHex={id ? findAroma(id)!.colorHex : customColor(label)} isChosen={false} />
						<span>{count} fois</span>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="empty">Note un vin de cette région : ses arômes se rangeront ici.</p>
		{/if}
		<p class="source">Source : {guide.source}</p>
	</section>

	<a class="next" href="/regions/{regionSlug(next)}">
		<LivingGradient palette={wineMoods.red.palette} />
		<span>Région suivante</span>
		<strong>{next}</strong>
	</a>
</article>

<style>
	article {
		overflow: clip;
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
	}
	header {
		position: relative;
		height: min(76svh, 720px);
		min-height: 430px;
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 34px), 0 100%);
		overflow: hidden;
	}
	header > img {
		width: 100%;
		height: 112%;
		object-fit: cover;
	}
	.pictured::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(rgb(28 8 6 / 0.35), transparent 30%, transparent 42%, rgb(28 8 6 / 0.88) 94%);
	}
	.map {
		position: absolute;
		inset: 20px 0 70px;
	}
	.back {
		position: absolute;
		top: calc(14px + env(safe-area-inset-top));
		left: 12px;
		z-index: 2;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--color-ink);
		color: #fff;
	}
	.title {
		position: absolute;
		inset: auto var(--gutter) 58px;
		z-index: 1;
	}
	h1 {
		font-size: min(23vw, 112px, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.56));
		line-height: 0.84;
		letter-spacing: -0.055em;
	}
	.title p {
		max-width: 30ch;
		margin-top: 14px;
		font: italic 400 23px/1.18 var(--font-accent);
	}
	header small {
		position: absolute;
		top: calc(28px + env(safe-area-inset-top));
		right: 16px;
		z-index: 1;
		max-width: 66%;
		font-size: 12px;
		text-align: right;
		text-shadow: 0 1px 4px #000;
	}
	nav {
		position: sticky;
		top: 0;
		z-index: 5;
		display: flex;
		justify-content: safe center;
		padding: env(safe-area-inset-top) 8px 0;
		overflow-x: auto;
		scrollbar-width: none;
		background: var(--color-paper);
	}
	nav a {
		position: relative;
		display: grid;
		flex: none;
		place-items: center;
		min-height: 52px;
		padding-inline: clamp(7px, 2.7vw, 11px);
		font-weight: 700;
	}
	nav a::after {
		content: '';
		position: absolute;
		inset: auto 9px 8px;
		height: 3px;
		background: var(--color-wine);
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	nav [aria-current]::after {
		transform: skewX(-24deg);
	}
	section {
		--bar: var(--color-wine);
		position: relative;
		display: grid;
		gap: 26px;
		padding: 46px var(--gutter) 58px;
		scroll-margin-top: calc(40px + env(safe-area-inset-top));
	}
	section > :global(*) {
		position: relative;
		min-width: 0;
	}
	section > :global(.gradient) {
		position: absolute;
	}
	.stats div:first-child:nth-last-child(odd) {
		grid-column: 1 / -1;
	}
	.tinted {
		--bar: currentColor;
		color: var(--mood-text);
	}
	.tinted,
	.night {
		padding-block: 78px 84px;
		clip-path: polygon(0 34px, 100% 0, 100% calc(100% - 34px), 0 100%);
	}
	.night {
		background: #000;
		color: #fff;
	}
	h2 {
		font-size: clamp(46px, 14vw, 66px);
		line-height: 0.92;
		letter-spacing: -0.045em;
	}
	h3 {
		font: italic 400 23px/1.1 var(--font-accent);
	}
	.facts {
		display: grid;
		gap: 22px;
	}
	.facts dt {
		font-weight: 700;
	}
	.facts dd {
		font: 400 27px/1.14 var(--font-display);
		letter-spacing: -0.02em;
		text-wrap: pretty;
	}
	.stats {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 24px 14px;
		color: var(--color-wine);
	}
	.stats dd {
		font: 400 clamp(42px, 13vw, 62px)/0.9 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
		white-space: nowrap;
	}
	.stats dt {
		margin-top: 6px;
		font-weight: 600;
		line-height: 1.25;
		color: var(--color-ink);
	}
	.years {
		display: flex;
		gap: 22px;
		margin-inline: calc(-1 * var(--gutter));
		padding-inline: var(--gutter);
		overflow-x: auto;
		scrollbar-width: none;
		font: 400 52px/1 var(--font-display);
		letter-spacing: -0.045em;
		font-variant-numeric: lining-nums;
		color: var(--color-wine);
	}
	.area {
		display: grid;
		gap: 8px;
	}
	.words {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 18px;
		font: 400 clamp(29px, 8.600vw, 40px)/1.08 var(--font-display);
		letter-spacing: -0.03em;
	}
	.words small {
		margin-left: 7px;
		padding: 2px 9px 3px;
		border-radius: 999px;
		background: var(--mood-text);
		color: var(--on-badge);
		font: 800 12px/1.3 var(--font-ui);
		letter-spacing: 0;
		vertical-align: middle;
	}
	.grapes {
		color: var(--color-wine);
	}
	.grapes a {
		text-decoration: underline 2px;
		text-underline-offset: 5px;
	}
	.aside,
	.source {
		font-size: 14px;
		color: var(--text-soft);
	}
	.empty {
		font: 400 25px/1.2 var(--font-display);
	}
	.action {
		justify-self: start;
		padding: 14px 26px;
		border-radius: 999px;
		background: #fff;
		color: var(--color-wine);
		font-weight: 800;
	}
	.aromas {
		--icon-size: 74px;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 18px 6px;
		text-align: center;
	}
	.aromas span {
		font-size: 13px;
	}
	.next {
		position: relative;
		display: grid;
		gap: 4px;
		padding: 74px var(--gutter) calc(56px + var(--bottom-height) - var(--tab-bar-height));
		clip-path: polygon(0 34px, 100% 0, 100% 100%, 0 100%);
		color: #fff;
	}
	.next > :not(:global(.gradient)) {
		position: relative;
	}
	.next span {
		font: italic 400 22px/1.1 var(--font-accent);
	}
	.next strong {
		font: 400 clamp(44px, 13vw, 64px)/0.95 var(--font-display);
		letter-spacing: -0.045em;
	}
	@supports (animation-timeline: scroll()) {
		@media (prefers-reduced-motion: no-preference) {
			header > img {
				animation: drift linear both;
				animation-timeline: scroll();
				animation-range: 0 80svh;
			}
		}
	}
	@keyframes drift {
		to {
			transform: translateY(-9%) scale(1.06);
		}
	}
</style>
