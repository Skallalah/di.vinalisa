<script lang="ts">
	import BackButton from '#lib/components/BackButton.svelte';
	import Drawing from '#lib/components/Drawing.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import GazetteLogo from '#lib/components/gazette/GazetteLogo.svelte';
	import PhotoGallery from '#lib/components/gazette/PhotoGallery.svelte';
	import RecommendationShelf from '#lib/components/library/RecommendationShelf.svelte';
	import { typeset } from '#lib/domain/format.ts';
	import { sections, sheetsOf } from '#lib/domain/library.ts';
	import { magazineAuthor, magazineQuote } from '#lib/domain/magazines.ts';
	import { ratPicks } from '#lib/domain/recommendations.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { link } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { magazine } = $derived(data);
	/** Les cinq notions du numéro 1, telles que l'app les explique. */
	const notions = sheetsOf(sections[0]).filter(({ slug }) => ['cepage', 'region-viticole', 'domaine', 'aoc', 'cru'].includes(slug));
	const lessons = $derived(
		magazine.lesson === 'definitions'
			? notions.map(({ slug, title }) => ({ href: `/ressources/${slug}`, title }))
			: regionNames.map((name) => ({ href: `/regions/${regionSlug(name)}`, title: name }))
	);
</script>

<svelte:head><title>La Gazette n° {magazine.number} | Di.Vinalisa</title></svelte:head>

<PageMood universe="gazette">
	<header>
		<BackButton href="/ressources/gazette" label="Retour à la Gazette" />
		<GazetteLogo />
		<p>{magazine.date}, n° {magazine.number}</p>
		<h1>{magazine.title}</h1>
	</header>

	<section class="editorial">
		<figure>
			<img src={link(magazineAuthor.photo)} alt="Lisa, un verre de blanc à la main" width="600" height="800" />
			<blockquote>« {typeset(magazineQuote)} »</blockquote>
		</figure>
		<h2>{typeset(magazine.editorial.title)}</h2>
		{#each magazine.editorial.paragraphs as paragraph (paragraph)}<p>{typeset(paragraph)}</p>{/each}
		<p>{magazine.editorial.farewell},</p>
		<p class="signature">{magazineAuthor.name}<small>{magazineAuthor.role}</small></p>
	</section>

	<section class="lesson">
		<h2>Enseignement du mois<em>{magazine.lesson === 'definitions' ? 'définir un vin' : 'découvrir les régions'}</em></h2>
		<ul>{#each lessons as { href, title } (href)}<li><a href={link(href)}>{title}<Icon name="next" size={20} /></a></li>{/each}</ul>
	</section>

	{#if magazine.booklet}
		<a class="booklet" href={link(`/ressources/gazette/${magazine.booklet}`)}>
			<img src={link(`/gazette/photos/degustation-${magazine.booklet}-1.webp`)} alt="" width="900" height="1200" />
			<span>Retour en image<strong>Dégustation n° {magazine.booklet}</strong></span>
		</a>
	{/if}
	{#if magazine.hasRatPicks}
		<div class="rat">
			<div class="drawing"><Drawing name="rat" size={104} /></div>
			<header><h2>La reco du rat</h2><p>à moins de 10 €</p></header>
			<RecommendationShelf label="La reco du rat" picks={ratPicks} />
		</div>
	{/if}
	{#if magazine.outing}
		<section class="outing">
			<h2>{magazine.outing.title}</h2>
			<p>{typeset(magazine.outing.text)}</p>
			<PhotoGallery photos={magazine.outing.photos} label={magazine.outing.title} />
		</section>
	{/if}
</PageMood>

<style>
	header {
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 34px;
	}
	header > :global(a) {
		margin: 0 0 18px -10px;
	}
	header p {
		margin-top: 26px;
		color: var(--text-soft);
		font-weight: 600;
	}
	h1 {
		margin-top: 4px;
		font-size: clamp(48px, 14vw, 66px);
		line-height: 0.95;
		letter-spacing: -0.045em;
	}
	.editorial {
		padding-inline: var(--gutter);
	}
	figure {
		position: relative;
		margin: 0 0 44px calc(-1 * var(--gutter));
	}
	figure img {
		width: 76%;
		height: 360px;
		object-fit: cover;
	}
	blockquote {
		position: absolute;
		right: 0;
		bottom: -20px;
		width: 64%;
		padding: 16px 18px;
		background: #e4dcd2;
		color: #000;
		font-weight: 800;
		line-height: 1.25;
	}
	h2 {
		font: italic 800 clamp(26px, 7.600vw, 34px)/1.02 var(--font-ui);
		letter-spacing: -0.03em;
	}
	.editorial p {
		margin-top: 16px;
		font: 400 19px/1.45 var(--font-display);
	}
	.editorial .signature {
		font: italic 400 32px/1 var(--font-accent);
		text-align: right;
	}
	small {
		display: block;
		margin-top: 6px;
		font: 700 15px/1 var(--font-ui);
	}
	.lesson {
		margin-top: 52px;
		padding: 34px var(--gutter) 28px;
		background: #f3f2f1;
		color: #000;
	}
	em {
		display: block;
		font: italic 400 27px/1.1 var(--font-accent);
		letter-spacing: 0;
	}
	.lesson ul {
		margin-top: 16px;
	}
	.lesson a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 54px;
		border-bottom: 1px solid rgb(0 0 0 / 0.16);
		font: 400 24px/1 var(--font-display);
		letter-spacing: -0.02em;
	}
	.lesson li:last-child a {
		border: 0;
	}
	.booklet {
		position: relative;
		display: block;
	}
	.booklet img {
		width: 100%;
		height: 440px;
		object-fit: cover;
	}
	.booklet span {
		position: absolute;
		left: 0;
		bottom: 0;
		padding: 18px 40px 20px var(--gutter);
		background: #000;
		font: italic 400 21px/1.1 var(--font-accent);
	}
	.booklet strong {
		display: block;
		font: 400 32px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.rat {
		position: relative;
		padding: 56px var(--gutter) 0;
	}
	.drawing {
		position: absolute;
		top: 28px;
		right: var(--gutter);
	}
	.outing {
		padding-block: 40px 52px;
	}
	.outing h2,
	.outing p {
		padding-inline: var(--gutter);
	}
	.outing p {
		margin: 6px 0 20px;
		font: italic 400 21px/1.2 var(--font-accent);
	}
	.rat header {
		padding-bottom: 12px;
	}
	.rat header h2 {
		font: italic 800 clamp(22px, 6.500vw, 29px)/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	.rat header p {
		margin-top: 3px;
		font: italic 400 22px/1.1 var(--font-accent);
	}
</style>
