<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import type { Sheet } from '#lib/domain/library.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import BackButton from '../BackButton.svelte';
	import Drawing from '../Drawing.svelte';
	import CountryMap from '../guide/CountryMap.svelte';

	/** L'infographie « Définition » à la taille de l'écran : le dessin, le mot, son genre, puis son sens en grand. */
	let { sheet, back, backLabel }: { sheet: Sheet; back: string; backLabel: string } = $props();
	const word = $derived(sheet.fullTitle ?? sheet.title);
	const letters = $derived(Math.max(...word.split(' ').map((part) => part.length), 6));
</script>

<header>
	<div class="top">
		<BackButton href={back} label={backLabel} />
		<span class="kind">Définition</span>
	</div>
	<div class={['word', { wide: sheet.hasMap }]}>
		{#if sheet.drawing && !sheet.hasMap}<Drawing name={sheet.drawing} size={150} />{/if}
		<div>
			<h1 style:--letters={letters}>{word}</h1>
			<p>{sheet.gender}</p>
		</div>
	</div>
	{#if sheet.hasMap}<div class="map"><CountryMap tasted={new Set(regionNames)} /></div>{/if}
	<blockquote>« {typeset(sheet.definition!)} »</blockquote>
</header>

<style>
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 0 calc(var(--gutter) - 10px);
	}
	.kind {
		font: italic 800 29px/1 var(--font-ui);
		letter-spacing: -0.025em;
		text-transform: uppercase;
		color: var(--color-wine);
	}
	.word {
		--room: 168px;
		display: flex;
		align-items: flex-end;
		gap: 18px;
		padding: 30px var(--gutter) 0;
	}
	.word > div {
		flex: 1;
		min-width: 0;
		text-align: right;
	}
	.wide {
		--room: 0px;
	}
	h1 {
		font-size: min(44px, (min(100vw, var(--page-width)) - var(--room) - 2 * var(--gutter)) / (var(--letters) * 0.72));
		line-height: 1;
		letter-spacing: -0.02em;
		text-transform: uppercase;
		color: var(--color-wine);
	}
	p {
		margin-top: 6px;
		font: 400 20px/1.1 var(--font-display);
		color: #6f6a66;
	}
	.map {
		margin-top: 8px;
	}
	blockquote {
		padding: 36px var(--gutter) 34px;
		font: 400 clamp(28px, 8vw, 34px) / 1.2 var(--font-display);
		letter-spacing: -0.022em;
		text-align: center;
		text-wrap: balance;
	}
</style>
