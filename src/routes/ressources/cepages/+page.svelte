<script lang="ts">
	import GrapeVine, { type VineGrape } from '#lib/components/GrapeVine.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import { grapes as entries } from '#lib/domain/grapes.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import { tasteColor } from '#lib/state/taste-color.svelte.ts';

	/** En couleur, les cépages dont la fiche est prête : ils ouvrent la vigne. */
	const ready = new Set(entries.filter(({ profile }) => profile).map(({ slug }) => slug));
	const listOf = (color: WineColor): VineGrape[] =>
		entries
			.filter((entry) => entry.color === color)
			.map(({ slug, name }) => ({ slug, name, count: 0 }))
			.toSorted((a, b) => Number(ready.has(b.slug)) - Number(ready.has(a.slug)));
	const grapes = { red: listOf('red'), white: listOf('white') };
</script>

<svelte:head><title>Les cépages | Di.Vinalisa</title></svelte:head>

<PageMood universe="taste">
	<PlainHeader title="Les cépages" back="/ressources/rubrique/deguster" backLabel="Retour à Déguster" />
	<div>
		<GrapeVine
			{grapes}
			bind:color={tasteColor.current}
			lit={({ slug }) => ready.has(slug)}
			describe={({ slug }) => (ready.has(slug) ? 'fiche prête' : 'fiche à venir')}
		/>
	</div>
</PageMood>

<style>
	div {
		padding: 0 var(--gutter) 40px;
	}
</style>
