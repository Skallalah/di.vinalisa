<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import SheetList from '#lib/components/SheetList.svelte';
	import { sectionMoods } from '#lib/design/palettes.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { section } = $derived(data);
	/** Les pages qui ne sont pas des fiches gardent leur place dans la rubrique. */
	const extras: Record<string, { first?: { href: string; title: string; lead: string }; last?: { href: string; title: string; lead: string } }> = {
		deguster: { last: { href: '/ressources/quiz', title: 'S’entraîner', lead: 'Cinq questions sur tes bouteilles.' } },
		decouvrir: { first: { href: '/ressources/cepages', title: 'Les cépages', lead: 'Chardonnay, Pinot noir et tous les autres.' } }
	};
	const links = $derived.by(() => {
		const { first, last } = extras[section.slug] ?? {};
		const sheets = section.sheets.map(({ slug, title, lead }) => ({ href: `/ressources/${slug}`, title, lead }));
		return [...(first ? [first] : []), ...sheets, ...(last ? [last] : [])];
	});
</script>

<svelte:head><title>{section.title} | Di.Vinalisa</title></svelte:head>

<PageMood mood={sectionMoods[section.slug]} band={section.slug}>
	<PlainHeader title={section.title} lead={section.subtitle} back="/ressources" backLabel="Retour aux ressources" isIndex />
	<SheetList {links} />
	<div></div>
</PageMood>

<style>
	div {
		height: 40px;
	}
</style>
