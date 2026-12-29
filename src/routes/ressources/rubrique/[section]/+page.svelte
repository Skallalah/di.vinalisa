<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import SheetList from '#lib/components/SheetList.svelte';
	import Fold from '#lib/components/library/Fold.svelte';
	import type { Sheet } from '#lib/domain/library.ts';
	import { link } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { section } = $derived(data);

	/** Les pages qui ne sont pas des fiches ont leur place dans la rubrique, dans leur propre partie. */
	type Part = { title?: string; links: ReturnType<typeof linksTo> };
	const linksTo = (sheets: readonly Sheet[]) => sheets.map(({ slug, title, lead, drawing }) => ({ href: `/ressources/${slug}`, title, lead, drawing }));
	const parts = $derived.by((): Part[] => {
		const own: Part[] = section.parts.map(({ title, sheets }) => ({ title, links: linksTo(sheets) }));
		if (section.slug === 'deguster')
			return [...own, { title: 'Découvrir les cépages', links: [{ href: '/ressources/cepages', title: 'Les cépages', lead: undefined, drawing: undefined }] }];
		return own;
	});
</script>

<svelte:head><title>{section.title} | Di.Vinalisa</title></svelte:head>

<PageMood universe={section.universe} band={section.slug}>
	<PlainHeader title={section.title} back="/ressources" backLabel="Retour aux ressources" isIndex />
	{#each parts as { title, links } (title)}
		{#if section.slug === 'apprendre' && title}
			<Fold {title}><SheetList {links} label={title} /></Fold>
		{:else}
			<section>
				{#if title}<h2>{title}</h2>{/if}
				<SheetList {links} label={title} />
			</section>
		{/if}
	{/each}
	{#if section.slug === 'apprendre'}
		<a class="publications" href={link('/publications-di-vinalisa.pdf')} target="_blank" rel="noopener">
			<span><strong>Toutes les publications</strong><span>Les infographies Di.Vinalisa, PDF de 6&nbsp;Mo</span></span>
			<Icon name="next" />
		</a>
	{/if}
</PageMood>

<style>
	section {
		padding-bottom: 34px;
	}
	h2 {
		padding: 0 var(--gutter) 14px;
		font: 800 21px/1.15 var(--font-ui);
		letter-spacing: -0.01em;
		color: var(--title);
	}
	.publications {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 26px var(--gutter) 28px;
		background: var(--color-wine);
		color: #fff;
	}
	strong {
		display: block;
		font: 400 27px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.publications span span {
		display: block;
		margin-top: 4px;
		font: italic 400 17px/1.25 var(--font-accent);
	}
</style>
