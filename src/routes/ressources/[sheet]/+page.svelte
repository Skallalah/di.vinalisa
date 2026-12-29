<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import Anecdotes from '#lib/components/library/Anecdotes.svelte';
	import AppellationLevels from '#lib/components/library/AppellationLevels.svelte';
	import AromaSheet from '#lib/components/library/AromaSheet.svelte';
	import BottleAnatomy from '#lib/components/library/BottleAnatomy.svelte';
	import Corks from '#lib/components/library/Corks.svelte';
	import CruLevels from '#lib/components/library/CruLevels.svelte';
	import DefinitionHead from '#lib/components/library/DefinitionHead.svelte';
	import GrapeTraits from '#lib/components/library/GrapeTraits.svelte';
	import PalateSheet from '#lib/components/library/PalateSheet.svelte';
	import Ranking from '#lib/components/library/Ranking.svelte';
	import RobeSheet from '#lib/components/library/RobeSheet.svelte';
	import Timeline from '#lib/components/library/Timeline.svelte';
	import Vineyard from '#lib/components/library/Vineyard.svelte';
	import Winemaking from '#lib/components/library/Winemaking.svelte';
	import UselessFacts from '#lib/components/library/UselessFacts.svelte';
	import Recommendations from '#lib/components/library/Recommendations.svelte';
	import Places from '#lib/components/library/Places.svelte';
	import Aside from '#lib/components/library/Aside.svelte';
	import Page from '#lib/components/library/Page.svelte';
	import Pages from '#lib/components/library/Pages.svelte';
	import RichText from '#lib/components/RichText.svelte';
	import type { SheetExhibit } from '#lib/domain/library.ts';
	import type { Component } from 'svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { sheet, section } = $derived(data);

	const exhibits: Record<SheetExhibit, Component> = {
		'grape-traits': GrapeTraits,
		appellation: AppellationLevels,
		crus: CruLevels,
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
		'useless-facts': UselessFacts,
		recommendations: Recommendations,
		places: Places
	};
	/** L'infographie montre déjà l'objet dessiné. */
	const framed: readonly SheetExhibit[] = ['bottle', 'corks', 'ranking', 'timeline'];
	/** Ces fiches se lisent page par page, comme les définitions. */
	const paged: readonly SheetExhibit[] = ['anecdotes', 'useless-facts'];
	const back = $derived(`/ressources/rubrique/${section.slug}`);
	const backLabel = $derived(`Retour à ${section.title}`);
	const Exhibit = $derived(sheet.exhibit && exhibits[sheet.exhibit]);
</script>

<svelte:head><title>{sheet.title} | Di.Vinalisa</title></svelte:head>

<!-- Toutes les fiches d'Apprendre ont le même beige, celui des infographies. -->
<PageMood universe={section.universe === 'learn' ? 'lesson' : section.universe}>
	{#key sheet.slug}
		<article>
			{#if sheet.definition || paged.includes(sheet.exhibit!)}
				<Pages {back} {backLabel}>
					{#if sheet.definition}<DefinitionHead {sheet} />{/if}
					{#if sheet.paragraphs.length}
						<Page>
							<div class="text">{#each sheet.paragraphs as paragraph (paragraph)}<RichText text={paragraph} />{/each}</div>
							{#if sheet.aside}<Aside text={sheet.aside} />{/if}
						</Page>
					{/if}
					{#if Exhibit}<Exhibit />{/if}
				</Pages>
			{:else if sheet.exhibit === 'recommendations'}
				<!-- Un seul écran, qui porte son propre titre. -->
				<Exhibit />
			{:else}
				<PlainHeader title={sheet.title} lead={sheet.lead} drawing={section.slug === 'apprendre' && !framed.includes(sheet.exhibit!) ? sheet.drawing : undefined} {back} {backLabel} />
				<div class="body">{#if Exhibit}<Exhibit />{/if}</div>
			{/if}
		</article>
	{/key}
</PageMood>

<style>
	article {
		overflow-x: clip;
	}
	.body {
		display: grid;
		gap: 28px;
		padding: 0 var(--gutter) 56px;
	}
	.body > :global(*) {
		min-width: 0;
	}
	.text {
		display: grid;
		gap: 16px;
		font: 400 21px/1.36 var(--font-display);
		letter-spacing: -0.008em;
		text-wrap: pretty;
		padding-top: 44px;
	}
</style>
