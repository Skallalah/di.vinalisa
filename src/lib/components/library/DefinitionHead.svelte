<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import type { Sheet } from '#lib/domain/library.ts';
	import { landPath, regionShapes } from '#lib/map/france.ts';
	import Drawing from '../Drawing.svelte';

	/** L'infographie « Définition », première page de la fiche. Dessin, mot et encadré brun gardent leur place d'un mot à l'autre. */
	let { sheet }: { sheet: Sheet } = $props();
	const word = $derived(sheet.fullTitle ?? sheet.title);
	const letters = $derived(Math.max(...word.split(' ').map((part) => part.length), 6));
	const quote = $derived(typeset(sheet.definition!));
</script>

<header data-page>
	<span class="kind">Définition</span>
	<div class="word">
		{#if sheet.hasMap}
			<svg class="map" viewBox="32 0 512 526" aria-hidden="true"><path class="land" d={landPath} />{#each regionShapes as { name, path } (name)}<path d={path} />{/each}</svg>
		{:else if sheet.drawing}
			<Drawing name={sheet.drawing} size={150} />
		{/if}
		<div>
			<h1 style:--letters={letters}>{word}</h1>
			<p>{sheet.gender}</p>
		</div>
	</div>
	<blockquote class={{ long: quote.length > 90 }}><span>« {quote} »</span></blockquote>
</header>

<style>
	/* Les proportions des originales : le mot au-dessus, le brun dans la moitié basse, un peu de beige au pied. */
	header {
		display: grid;
		grid-template-rows: 55fr 39fr 6fr;
		height: calc(100svh - var(--bottom-height));
		min-height: 540px;
		scroll-snap-align: start;
	}
	header > * {
		grid-column: 1;
	}
	.kind {
		grid-row: 1;
		justify-self: end;
		padding: calc(24px + env(safe-area-inset-top)) var(--gutter) 0 0;
		font: italic 800 29px/1 var(--font-ui);
		letter-spacing: -0.025em;
		text-transform: uppercase;
		color: var(--color-wine);
	}
	.word {
		grid-row: 1;
		align-self: center;
		display: grid;
		grid-template-columns: 150px 1fr;
		align-items: end;
		gap: 18px;
		padding: 50px var(--gutter) 0;
	}
	.word > div {
		text-align: right;
	}
	.map {
		width: 150px;
		height: 150px;
		fill: var(--color-wine);
		fill-rule: evenodd;
	}
	.land {
		fill: #fff;
		stroke: var(--color-ink);
		stroke-width: 5;
		stroke-linejoin: round;
	}
	h1 {
		font-size: min(44px, (min(100vw, var(--page-width)) - 168px - 2 * var(--gutter)) / (var(--letters) * 0.72));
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
	blockquote {
		grid-row: 2;
		display: grid;
		place-items: center;
		padding: 16px 34px;
		background: var(--color-brown);
		color: #fff;
		font: 400 clamp(25px, 7.600vw, 33px) / 1.24 var(--font-display);
		letter-spacing: -0.018em;
		text-align: center;
	}
	.long {
		font-size: clamp(23px, 6.700vw, 29px);
	}
	blockquote span {
		text-wrap: balance;
	}
</style>
