<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import Icon from './Icon.svelte';

	/** L'en-tête des pages à lire : un retour, un titre, une phrase. Rien d'autre. */
	let { title, lead, back, backLabel }: { title: string; lead?: string; back: string; backLabel: string } = $props();

	const letters = $derived(Math.max(...title.split(/[\s]/).map((word) => word.length)));
</script>

<header>
	<a href={back} aria-label={backLabel}><Icon name="back" /></a>
	<h1 style:--letters={letters}>{title}</h1>
	{#if lead}<p>{typeset(lead)}</p>{/if}
</header>

<style>
	header {
		padding: calc(12px + env(safe-area-inset-top)) var(--gutter) 26px;
	}
	a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		margin: 0 0 14px -12px;
	}
	h1 {
		font: italic 800 min(46px, 12vw, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.68)) / 0.95 var(--font-ui);
		letter-spacing: -0.035em;
		text-transform: uppercase;
		overflow-wrap: break-word;
	}
	p {
		max-width: 32ch;
		margin-top: 8px;
		font: italic 400 23px/1.2 var(--font-accent);
		color: var(--text-soft);
	}
</style>
