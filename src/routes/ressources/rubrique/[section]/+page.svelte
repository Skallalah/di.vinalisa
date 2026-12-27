<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import SheetList from '#lib/components/SheetList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { section } = $derived(data);
	/** Les pages qui ne sont pas des fiches gardent leur place dans la rubrique. */
	const extras: Record<string, { first: { href: string; title: string; lead: string } }> = {
		deguster: { first: { href: '/ressources/cepages', title: 'Les cépages', lead: 'Chardonnay, Pinot noir et tous les autres.' } },
		boire: { first: { href: '/collection', title: 'Mes bouteilles', lead: 'Tout ce que tu as goûté, rangé par région ou par cépage.' } }
	};
	const links = $derived.by(() => {
		const first = extras[section.slug]?.first;
		const sheets = section.sheets.map(({ slug, title, lead }) => ({ href: `/ressources/${slug}`, title, lead }));
		return [...(first ? [first] : []), ...sheets];
	});
</script>

<svelte:head><title>{section.title} | Di.Vinalisa</title></svelte:head>

<PageMood universe={section.universe} band={section.slug}>
	<PlainHeader title={section.title} lead={section.subtitle} back="/ressources" backLabel="Retour aux ressources" isIndex />
	<SheetList {links} />
	<div></div>
</PageMood>

<style>
	div {
		height: 40px;
	}
</style>
