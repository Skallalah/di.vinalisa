<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import type { DrawingName } from '#lib/design/drawings/index.ts';
	import BackButton from './BackButton.svelte';
	import BrandTitle from './BrandTitle.svelte';
	import Drawing from './Drawing.svelte';

	/**
	 * L'en-tête des pages à lire : un retour, un titre, une phrase. Rien d'autre.
	 * `isIndex` : un sommaire porte le titre signature ; `isInline` : il se tient à côté du retour. une fiche, son nom en grand, et son dessin s'il existe.
	 */
	let {
		title,
		lead,
		back,
		backLabel,
		drawing,
		isIndex = false,
		isInline = false
	}: { title: string; lead?: string; drawing?: DrawingName; back: string; backLabel: string; isIndex?: boolean; isInline?: boolean } = $props();

	const letters = $derived(Math.max(...title.split(/[\s-]/).map((word) => word.length), 6));
</script>

<header class={{ inline: isInline }}>
	<BackButton href={back} label={backLabel} />
	{#if drawing}<div class="drawing"><Drawing name={drawing} size={128} /></div>{/if}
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
		position: relative;
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 30px;
	}
	header :global(a) {
		margin: 0 0 26px -10px;
	}
	/* Une rubrique : le retour et le titre sur la même ligne, au milieu du bandeau. */
	.inline {
		display: flex;
		align-items: center;
		gap: 14px;
		min-height: calc(132px + env(safe-area-inset-top));
		padding-block: env(safe-area-inset-top) 0;
	}
	.inline :global(a) {
		flex: none;
		margin: 0 0 0 -10px;
	}
	/* À droite du retour, comme sur les infographies « Définition ». */
	.drawing {
		position: absolute;
		top: calc(14px + env(safe-area-inset-top));
		right: var(--gutter);
	}
	header:has(.drawing) .words {
		padding-top: 86px;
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
