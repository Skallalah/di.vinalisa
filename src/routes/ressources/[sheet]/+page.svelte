<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import Anecdotes from '#lib/components/library/Anecdotes.svelte';
	import AppellationLevels from '#lib/components/library/AppellationLevels.svelte';
	import AromaSheet from '#lib/components/library/AromaSheet.svelte';
	import BottleAnatomy from '#lib/components/library/BottleAnatomy.svelte';
	import Corks from '#lib/components/library/Corks.svelte';
	import Definition from '#lib/components/library/Definition.svelte';
	import GrapeTraits from '#lib/components/library/GrapeTraits.svelte';
	import PalateSheet from '#lib/components/library/PalateSheet.svelte';
	import Ranking from '#lib/components/library/Ranking.svelte';
	import RegionLesson from '#lib/components/library/RegionLesson.svelte';
	import RobeSheet from '#lib/components/library/RobeSheet.svelte';
	import Timeline from '#lib/components/library/Timeline.svelte';
	import Vineyard from '#lib/components/library/Vineyard.svelte';
	import Winemaking from '#lib/components/library/Winemaking.svelte';
	import WineShop from '#lib/components/library/WineShop.svelte';
	import { typeset } from '#lib/domain/format.ts';
	import type { SheetExhibit } from '#lib/domain/library.ts';
	import type { Component } from 'svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { sheet, section } = $derived(data);

	const exhibits: Record<SheetExhibit, Component> = {
		'grape-traits': GrapeTraits,
		map: RegionLesson,
		appellation: AppellationLevels,
		winemaking: Winemaking,
		vineyard: Vineyard,
		robe: RobeSheet,
		aromas: AromaSheet,
		palate: PalateSheet,
		bottle: BottleAnatomy,
		corks: Corks,
		ranking: Ranking,
		timeline: Timeline,
		anecdotes: Anecdotes,
		shop: WineShop
	};
	const Exhibit = $derived(sheet.exhibit && exhibits[sheet.exhibit]);
</script>

<svelte:head><title>{sheet.title} | Di.Vinalisa</title></svelte:head>

<PageMood universe={section.universe}>
	{#key sheet.slug}
		<article>
			<PlainHeader
				title={sheet.title}
				lead={sheet.lead}
				drawing={sheet.drawing}
				back="/ressources/rubrique/{section.slug}"
				backLabel="Retour à {section.title}"
			/>
			<div class="body">
				{#if sheet.definition}<Definition text={sheet.definition} />{/if}
				{#each sheet.paragraphs as paragraph (paragraph)}<p class="text">{typeset(paragraph)}</p>{/each}
				{#if Exhibit}<Exhibit />{/if}
			</div>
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
		padding: 0 var(--gutter) 44px;
	}
	.body > :global(*) {
		min-width: 0;
	}
	.text {
		font: 400 21px/1.36 var(--font-display);
		letter-spacing: -0.008em;
		text-wrap: pretty;
	}
</style>
