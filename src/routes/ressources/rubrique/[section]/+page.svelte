<script lang="ts">
	import BandMenu from '#lib/components/BandMenu.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import SheetList from '#lib/components/SheetList.svelte';
	import Fold from '#lib/components/library/Fold.svelte';
	import { sheetsOf, type Sheet } from '#lib/domain/library.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { section } = $derived(data);

	const linksTo = (sheets: readonly Sheet[]) => sheets.map(({ slug, title, lead, drawing }) => ({ href: `/ressources/${slug}`, title, lead, drawing }));
	/** Les pages qui ne sont pas des fiches ont leur place dans la rubrique. */
	const links = $derived([
		...linksTo(sheetsOf(section)),
		...(section.slug === 'deguster' ? [{ href: '/ressources/cepages', title: 'Les cépages', lead: undefined, drawing: 'grappe' as const }] : [])
	]);
</script>

<svelte:head><title>{section.title} | Di.Vinalisa</title></svelte:head>

<PageMood universe={section.universe} band={section.slug}>
	<div class="screen">
		<PlainHeader title={section.title} back="/ressources" backLabel="Retour aux ressources" isIndex isInline />
		{#if section.slug === 'apprendre'}
			{#each section.parts as { title, sheets } (title)}<Fold title={title!}><SheetList links={linksTo(sheets)} label={title} /></Fold>{/each}
		{:else}<BandMenu {links} label={section.title} />{/if}
	</div>
</PageMood>

<style>
	.screen {
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--bottom-height));
	}
</style>
