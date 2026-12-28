<script lang="ts">
	import type { Snippet } from 'svelte';
	import { link } from '#lib/paths.ts';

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
		<a class={{ quiet: isQuiet }} href={link(href)}>{@render children()}</a>
	{:else}
		<button class={{ quiet: isQuiet }} {onclick} {disabled}>{@render children()}</button>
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
		background: linear-gradient(transparent, var(--solid) 26px);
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
		display: grid;
		place-items: center;
		width: 100%;
		min-height: 58px;
		padding-inline: 24px;
		border-radius: 999px;
		background: var(--accent);
		color: var(--on-accent);
		font-size: 18px;
		font-weight: 800;
		transition:
			scale var(--motion-base) var(--motion-spring),
			background var(--motion-base),
			color var(--motion-base);
	}
	.quiet {
		background: var(--quiet);
		color: var(--on-quiet);
	}
	button:disabled {
		background: var(--off);
		color: var(--on-off);
		cursor: default;
	}
	:is(a, button):not(:disabled):active {
		scale: 0.96;
	}
</style>
