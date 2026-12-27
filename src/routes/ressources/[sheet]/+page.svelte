<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import Anecdotes from '#lib/components/library/Anecdotes.svelte';
	import AppellationLevels from '#lib/components/library/AppellationLevels.svelte';
	import AromaLesson from '#lib/components/library/AromaLesson.svelte';
	import BottleAnatomy from '#lib/components/library/BottleAnatomy.svelte';
	import Corks from '#lib/components/library/Corks.svelte';
	import HueTimeline from '#lib/components/library/HueTimeline.svelte';
	import PalateLesson from '#lib/components/library/PalateLesson.svelte';
	import Production from '#lib/components/library/Production.svelte';
	import Ranking from '#lib/components/library/Ranking.svelte';
	import RegionLesson from '#lib/components/library/RegionLesson.svelte';
	import RobeLesson from '#lib/components/library/RobeLesson.svelte';
	import Timeline from '#lib/components/library/Timeline.svelte';
	import Vineyard from '#lib/components/library/Vineyard.svelte';
	import Winemaking from '#lib/components/library/Winemaking.svelte';
	import WineShop from '#lib/components/library/WineShop.svelte';
	import { robeMoods, sectionMoods } from '#lib/design/palettes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { sheet, section, next } = $derived(data);
	/** La robe des blancs se juge sur son propre fond : la page le prend aussi. */
	const mood = $derived(sheet.exhibit === 'hues-white' ? robeMoods.white : sectionMoods[section.slug]);
</script>

<svelte:head><title>{sheet.title} | Di.Vinalisa</title></svelte:head>

<PageMood {mood}>
	{#key sheet.slug}
		<article>
			<PlainHeader title={sheet.title} lead={sheet.lead} back="/ressources/rubrique/{section.slug}" backLabel="Retour à {section.title}" />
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
				{:else if sheet.exhibit === 'corks'}<Corks />
				{:else if sheet.exhibit === 'map'}<RegionLesson />
				{:else if sheet.exhibit === 'vineyard'}<Vineyard />
				{:else if sheet.exhibit === 'production'}<Production />
				{:else if sheet.exhibit === 'ranking'}<Ranking />
				{:else if sheet.exhibit === 'timeline'}<Timeline />
				{:else if sheet.exhibit === 'anecdotes'}<Anecdotes />
				{:else if sheet.exhibit === 'shop'}<WineShop />
				{/if}
				{#if sheet.takeaway}<aside>{typeset(sheet.takeaway)}</aside>{/if}
				<p class="source">Source : {sheet.source}</p>
			</div>
			<a class="next" href={next ? `/ressources/${next.slug}` : `/ressources/rubrique/${section.slug}`}>
				<span>{next ? 'Fiche suivante' : 'Tu as tout lu'}</span>
				<strong>{next ? next.title : `Revenir à ${section.title}`}</strong>
				<Icon name="next" />
			</a>
		</article>
	{/key}
</PageMood>

<style>
	article {
		overflow: clip;
	}
	.body {
		display: grid;
		gap: 18px;
		padding: 0 var(--gutter) 30px;
	}
	.body > :global(*) {
		min-width: 0;
	}
	.text {
		font: 400 21px/1.36 var(--font-display);
		letter-spacing: -0.008em;
		text-wrap: pretty;
	}
	aside {
		margin-top: 12px;
		padding-top: 22px;
		border-top: 1px solid var(--rule);
		font: italic 400 25px/1.2 var(--font-accent);
		text-wrap: balance;
		color: var(--accent);
	}
	.source {
		margin-top: 8px;
		font-size: 13px;
		color: var(--text-soft);
	}
	.next {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		padding: 22px var(--gutter) 28px;
		border-top: 1px solid var(--rule);
	}
	.next span {
		font-size: 14px;
		font-weight: 600;
		color: var(--text-soft);
	}
	.next strong {
		grid-row: 2;
		font: 400 30px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.next :global(svg) {
		grid-area: 1 / 2 / 3 / 3;
	}
</style>
