<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Une page de `Pages` : la hauteur de l'écran, son titre d'infographie s'il existe, et son contenu au milieu. */
	let { title, sub, kind, children }: { title?: string; sub?: string; /** Le mot de l'infographie, en haut à droite. */ kind?: string; children: Snippet } = $props();
</script>

<section data-page>
	{#if kind}<p class="kind" aria-hidden="true">{kind}</p>{/if}
	{#if title}<h2>{title}{#if sub}{' '}<em>{sub}</em>{/if}</h2>{/if}
	<div class="content">{@render children()}</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--bottom-height));
		padding: calc(24px + env(safe-area-inset-top)) var(--gutter) 34px;
		scroll-snap-align: start;
	}
	.content {
		display: grid;
		gap: 28px;
		margin-block: auto;
	}
	.content > :global(*) {
		min-width: 0;
	}
	.kind {
		padding-left: 56px;
		margin-bottom: 18px;
		font: italic 800 clamp(23px, 7.200vw, 29px)/1 var(--font-ui);
		letter-spacing: -0.025em;
		text-align: right;
		text-transform: uppercase;
	}
	/* Le retour reste en haut à gauche : le titre passe dessous. */
	h2 {
		margin-bottom: 20px;
		padding-top: 44px;
		font: italic 800 clamp(31px, 9.200vw, 40px) / 0.96 var(--font-ui);
		letter-spacing: -0.035em;
		text-align: center;
		text-transform: uppercase;
	}
	em {
		display: block;
		margin-top: 4px;
		font: italic 400 0.76em/1.1 var(--font-accent);
		letter-spacing: 0;
		text-transform: none;
	}
</style>
