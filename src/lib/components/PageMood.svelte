<script lang="ts">
	import type { Snippet } from 'svelte';
	import { universes, type Universe } from '#lib/design/universes.ts';
	import LivingGradient from './LivingGradient.svelte';

	/**
	 * Une page dans un seul univers de la charte : sa couleur vit derrière le contenu pendant qu'il défile.
	 * Elle donne à ce qu'elle porte ses teintes (titre, accent, voile, filet), claires ou sombres.
	 * `band` : le bandeau touché qui s'étire jusqu'à devenir cette page.
	 */
	let { universe, band, children }: { universe: Universe; band?: string; children: Snippet } = $props();
	const mood = $derived(universes[universe]);
</script>

<div
	class={['mood', { dark: mood.isDark }]}
	style:color={mood.textColor}
	style:--ground={mood.palette[0]}
	style:--accent={mood.accent}
	style:--on-accent={mood.onAccent}
	data-universe={universe}
	data-band={band}
>
	<div class="sky"><LivingGradient palette={mood.palette} /></div>
	{@render children()}
</div>

<style>
	.mood {
		/* La couleur pleine du fond, pour ce qui doit s'y fondre : onglets collés, pastilles de frise. */
		--solid: var(--ground);
		--title: var(--color-wine);
		/* L'aplat des dessins. */
		--solid-ink: var(--color-wine);
		position: relative;
		isolation: isolate;
		min-height: calc(100svh - var(--bottom-height));
		/* Le fond passe derrière le bandeau de reprise, comme dans la collection. */
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
		padding-bottom: calc(var(--bottom-height) - var(--tab-bar-height));
	}
	/* Sur le gris du quiz, les titres sont blancs, comme au sommaire. Le petit texte reste noir : le blanc ne s'y lirait pas. */
	.mood[data-universe='quiz'] {
		--title: #fff;
		--text-soft: #2b2422;
	}
	.mood:is([data-universe='share'], [data-universe='taste'], [data-universe='gazette']) {
		--solid-ink: var(--color-terracotta);
	}
	.dark {
		--title: #fff;
		--veil: rgb(255 255 255 / 0.12);
		--rule: rgb(255 255 255 / 0.26);
		--text-soft: rgb(255 255 255 / 0.92);
	}
	/* Le brun et la terre cuite sont des tons moyens : seul le blanc plein y reste lisible en petit. */
	.mood:is([data-universe='drink'], [data-universe='curiosity']) {
		--text-soft: #fff;
	}
	/* Le blanc y a un peu moins de contraste : le petit texte grandit. */
	.mood[data-universe='curiosity'] {
		--lead-size: 20px;
	}
	.dark :global(:focus-visible) {
		outline-color: #fff;
	}
	.dark :global(.on-paper :focus-visible) {
		outline-color: var(--color-terracotta);
	}
	.sky {
		position: fixed;
		inset: 0 0 0 50%;
		z-index: -1;
		/* Un pixel de plus de chaque côté : sur une largeur impaire, le centrage laisserait voir un filet du fond. */
		width: calc(min(100vw, var(--page-width)) + 2px);
		translate: -50%;
		pointer-events: none;
	}
</style>
