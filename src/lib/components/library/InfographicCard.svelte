<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Le cadre des infographies : lin bordé de brun, titre en capitales inclinées. */
	let { title, sub, children }: { title: string; sub?: string; children: Snippet } = $props();
</script>

<section>
	<h2>{title}{#if sub}<em>{sub}</em>{/if}</h2>
	{@render children()}
</section>

<style>
	section {
		margin-inline: calc(8px - var(--gutter));
		padding: 28px 14px 30px;
		border: 9px solid var(--color-brown);
		background: var(--color-linen);
		color: var(--color-ink);
		overflow: clip;
	}
	h2 {
		font: italic 800 31px/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-align: center;
		text-transform: uppercase;
		color: var(--color-wine);
	}
	em {
		display: block;
		margin-top: 3px;
		font: italic 400 23px/1.1 var(--font-accent);
		letter-spacing: 0;
		text-transform: none;
		color: var(--color-ink);
	}
</style>
