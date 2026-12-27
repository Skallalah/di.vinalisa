<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import BackButton from './BackButton.svelte';
	import BrandTitle from './BrandTitle.svelte';

	/**
	 * L'en-tête des pages à lire : un retour, un titre, une phrase. Rien d'autre.
	 * Un sommaire porte le titre signature ; une fiche, son nom en grand.
	 */
	let {
		title,
		lead,
		back,
		backLabel,
		isIndex = false
	}: { title: string; lead?: string; back: string; backLabel: string; isIndex?: boolean } = $props();

	const letters = $derived(Math.max(...title.split(/[\s-]/).map((word) => word.length), 6));
</script>

<header>
	<BackButton href={back} label={backLabel} />
	<div class="words">
		{#if isIndex}
			<BrandTitle main={title} sub={lead && typeset(lead)} />
		{:else}
			<h1 style:--letters={letters}>{title}</h1>
			{#if lead}<p>{typeset(lead)}</p>{/if}
		{/if}
	</div>
</header>

<style>
	header {
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 30px;
	}
	header :global(a) {
		margin: 0 0 26px -10px;
	}
	.words {
		animation: arrive var(--motion-slow) var(--motion-ease-out);
	}
	h1 {
		color: var(--title, currentColor);
		font-size: min(68px, 17vw, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.5));
		line-height: 0.92;
		letter-spacing: -0.045em;
		overflow-wrap: break-word;
	}
	p {
		max-width: 30ch;
		margin-top: 12px;
		font: italic 400 23px/1.2 var(--font-accent);
		color: var(--text-soft);
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(22px);
		}
	}
</style>
