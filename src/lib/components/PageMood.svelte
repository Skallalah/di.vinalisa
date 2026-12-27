<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { WineMood } from '#lib/design/palettes.ts';
	import LivingGradient from './LivingGradient.svelte';

	/**
	 * Une page dans une seule ambiance : le dégradé vivant reste derrière le contenu pendant qu'il défile.
	 * Elle donne à ce qu'elle porte ses teintes (accent, voile, filet), claires ou sombres.
	 * `band` : le bandeau touché qui s'étire jusqu'à devenir cette page.
	 */
	let { mood, band, children }: { mood: WineMood; band?: string; children: Snippet } = $props();
</script>

<div class={['mood', { dark: mood.isDark }]} style:color={mood.textColor} style:--ground={mood.palette[0]} data-band={band}>
	<div class="sky"><LivingGradient palette={mood.palette} /></div>
	{@render children()}
</div>

<style>
	.mood {
		/* La couleur pleine du fond, pour ce qui doit s'y fondre : onglets collés, pastilles de frise. */
		--solid: var(--ground);
		--accent: var(--color-wine);
		--on-accent: #fff;
		--veil: rgb(255 255 255 / 0.55);
		--rule: rgb(60 25 15 / 0.16);
		--text-soft: #5e443b;
		position: relative;
		isolation: isolate;
		min-height: calc(100svh - var(--bottom-height));
		/* Le fond passe derrière le bandeau de reprise, comme dans la collection. */
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
		padding-bottom: calc(var(--bottom-height) - var(--tab-bar-height));
		transition: color var(--motion-slow);
	}
	.dark {
		--solid: color-mix(in srgb, var(--ground) 74%, #1e0206);
		--accent: #fff;
		--on-accent: var(--color-wine);
		--veil: rgb(255 255 255 / 0.12);
		--rule: rgb(255 255 255 / 0.22);
		--text-soft: rgb(255 255 255 / 0.86);
	}
	.dark :global(:focus-visible) {
		outline-color: #fff;
	}
	.sky {
		position: fixed;
		inset: 0 0 0 50%;
		z-index: -1;
		width: min(100%, var(--page-width));
		translate: -50%;
		pointer-events: none;
	}
	/* Un voile léger : le texte blanc reste lisible sur la tache la plus claire. */
	.dark .sky::after {
		content: '';
		position: absolute;
		inset: 0;
		background: rgb(30 2 6 / 0.26);
	}
</style>
