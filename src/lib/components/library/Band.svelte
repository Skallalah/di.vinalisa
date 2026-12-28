<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Le bandeau rosé qui ouvre chaque partie d'une fiche de Déguster, et sa phrase s'il y en a une. */
	let { title, text, children }: { title: string; text?: string; children: Snippet } = $props();
</script>

<section>
	<h2>{title}</h2>
	{#if text}<p>{text}</p>{/if}
	{@render children()}
</section>

<style>
	section {
		display: grid;
		gap: 22px;
	}
	section > :global(*) {
		min-width: 0;
	}
	h2 {
		margin-inline: calc(-1 * var(--gutter));
		padding: 9px var(--gutter) 11px;
		background: #a87f7e;
		font: italic 800 23px/1 var(--font-ui);
		letter-spacing: -0.015em;
		color: #fff;
	}
	p {
		font-size: 17px;
		line-height: 1.36;
	}
</style>
