<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Le geste qui fait avancer la soirée : en bas de l'écran, sous le pouce. */
	let {
		href,
		onclick,
		disabled = false,
		isQuiet = false,
		isSticky = true,
		hint,
		children
	}: { href?: string; onclick?: () => void; disabled?: boolean; isQuiet?: boolean; isSticky?: boolean; hint?: string; children: Snippet } = $props();
</script>

<div class={['action', { sticky: isSticky }]}>
	{#if hint}<p aria-live="polite">{hint}</p>{/if}
	{#if href}
		<a class={['button', { quiet: isQuiet }]} {href}>{@render children()}</a>
	{:else}
		<button class={['button', { quiet: isQuiet }]} {onclick} {disabled}>{@render children()}</button>
	{/if}
</div>

<style>
	.action {
		z-index: 3;
		display: grid;
		justify-items: center;
		gap: 10px;
		margin-top: auto;
		padding: 26px var(--gutter) 36px;
		background: linear-gradient(transparent, #000 26px);
	}
	/* Toujours visible : le viser au clavier ne fait pas défiler la page. */
	.sticky :is(a, button) {
		scroll-margin-bottom: -220px;
	}
	.sticky {
		position: sticky;
		bottom: var(--tab-bar-height);
	}
	p {
		font: italic 400 19px/1.2 var(--font-accent);
		text-align: center;
	}
	a,
	button {
		width: 100%;
		min-height: 58px;
		font-size: 18px;
	}
</style>
