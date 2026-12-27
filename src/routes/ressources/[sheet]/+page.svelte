<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import AppellationLevels from '#lib/components/library/AppellationLevels.svelte';
	import AromaLesson from '#lib/components/library/AromaLesson.svelte';
	import BottleAnatomy from '#lib/components/library/BottleAnatomy.svelte';
	import GrapeLesson from '#lib/components/library/GrapeLesson.svelte';
	import HueTimeline from '#lib/components/library/HueTimeline.svelte';
	import PalateLesson from '#lib/components/library/PalateLesson.svelte';
	import RegionLesson from '#lib/components/library/RegionLesson.svelte';
	import RobeLesson from '#lib/components/library/RobeLesson.svelte';
	import Winemaking from '#lib/components/library/Winemaking.svelte';
	import { wineMoods } from '#lib/design/palettes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { sheetPhotos } from '#lib/domain/region-photos.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { sheet, next } = $derived(data);
	const photo = $derived(sheetPhotos[sheet.slug]);
	const mood = $derived(wineMoods[sheet.slug.includes('blancs') || sheet.slug === 'chardonnay' ? 'white' : 'red']);
</script>

<svelte:head><title>{sheet.title} | Di.Vinalisa</title></svelte:head>

{#key sheet.slug}
	<article>
		<header class={{ pictured: photo }} style:color={mood.textColor}>
			{#if photo}
				<img src={photo.path} alt={photo.description} />
				<small>Photo : {photo.credit}</small>
			{:else}
				<LivingGradient palette={mood.palette} />
			{/if}
			<a href="/ressources" aria-label="Retour aux ressources"><Icon name="back" /></a>
			<h1 class={{ long: sheet.title.length > 12 }}>{sheet.title}</h1>
			<p>{sheet.lead}</p>
		</header>
		<div class="body">
			{#each sheet.paragraphs as paragraph (paragraph)}<p class="text">{typeset(paragraph)}</p>{/each}
			{#if sheet.exhibit === 'robe'}<RobeLesson />
			{:else if sheet.exhibit === 'hues-red'}<HueTimeline color="red" />
			{:else if sheet.exhibit === 'hues-white'}<HueTimeline color="white" />
			{:else if sheet.exhibit === 'aromas'}<AromaLesson />
			{:else if sheet.exhibit === 'palate'}<PalateLesson />
			{:else if sheet.exhibit === 'winemaking'}<Winemaking />
			{:else if sheet.exhibit === 'hierarchy'}<AppellationLevels />
			{:else if sheet.exhibit === 'bottle'}<BottleAnatomy />
			{:else if sheet.exhibit === 'map'}<RegionLesson />
			{:else if sheet.exhibit === 'grape' && sheet.grape}<GrapeLesson grape={sheet.grape} />
			{/if}
		</div>
		{#if sheet.takeaway}<aside><p>{typeset(sheet.takeaway)}</p></aside>{/if}
		<p class="source">Source : {sheet.source}</p>
		<a class="next" href={next ? `/ressources/${next.slug}` : '/ressources'}>
			<span>{next ? 'Fiche suivante' : 'Tu as tout parcouru'}</span>
			<strong>{next ? next.title : 'Les ressources'}</strong>
		</a>
	</article>
{/key}

<style>
	article {
		overflow: clip;
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
	}
	header {
		position: relative;
		display: grid;
		align-content: end;
		min-height: min(46svh, 400px);
		padding: calc(76px + env(safe-area-inset-top)) var(--gutter) 60px;
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 34px), 0 100%);
	}
	h1,
	header p {
		position: relative;
	}
	.pictured {
		min-height: min(68svh, 600px);
	}
	.pictured::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		background: linear-gradient(rgb(28 8 6 / 0.35), transparent 30%, rgb(28 8 6 / 0.86) 92%);
	}
	.pictured > a,
	.pictured > h1,
	.pictured > p,
	.pictured > small {
		z-index: 2;
	}
	header > img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	header > small {
		position: absolute;
		top: calc(24px + env(safe-area-inset-top));
		right: 16px;
		max-width: 66%;
		font-size: 12px;
		line-height: 1.3;
		text-align: right;
		text-shadow: 0 1px 4px #000;
	}
	header a {
		position: absolute;
		top: calc(14px + env(safe-area-inset-top));
		left: 12px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: #000;
		color: #fff;
	}
	h1 {
		font-size: clamp(62px, 19vw, 92px);
		line-height: 0.86;
		letter-spacing: -0.055em;
	}
	h1.long {
		font-size: clamp(48px, 14.500vw, 70px);
	}
	header p {
		max-width: 26ch;
		margin-top: 14px;
		font: italic 400 24px/1.16 var(--font-accent);
	}
	.body {
		display: grid;
		gap: 20px;
		padding: 34px var(--gutter) 46px;
	}
	.body > :global(*) {
		min-width: 0;
	}
	.text {
		font: 400 23px/1.32 var(--font-display);
		letter-spacing: -0.012em;
		text-wrap: pretty;
	}
	aside {
		padding: 72px var(--gutter) 78px;
		background: var(--color-linen);
		clip-path: polygon(0 34px, 100% 0, 100% calc(100% - 34px), 0 100%);
	}
	aside p {
		font: 400 clamp(32px, 9.500vw, 46px)/1.04 var(--font-display);
		letter-spacing: -0.035em;
		text-wrap: balance;
		color: var(--color-wine);
	}
	.source {
		padding: 22px var(--gutter) 26px;
		font-size: 14px;
		color: var(--text-soft);
	}
	.next {
		display: grid;
		gap: 4px;
		padding: 66px var(--gutter) calc(48px + var(--bottom-height) - var(--tab-bar-height));
		background: #000;
		color: #fff;
		clip-path: polygon(0 34px, 100% 0, 100% 100%, 0 100%);
	}
	.next span {
		font: italic 400 22px/1.1 var(--font-accent);
	}
	.next strong {
		font: 400 clamp(38px, 11.500vw, 56px)/0.96 var(--font-display);
		letter-spacing: -0.045em;
	}
</style>
