<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import type { Sheet } from '#lib/domain/library.ts';
	import BackButton from '../BackButton.svelte';
	import Drawing from '../Drawing.svelte';

	/** L'infographie « Définition » : le dessin, le mot, son genre, puis son sens dans le bandeau brun. */
	let { sheet, back, backLabel }: { sheet: Sheet; back: string; backLabel: string } = $props();
	const letters = $derived(Math.max(...sheet.title.split(' ').map((word) => word.length), 6));
</script>

<header>
	<div class="top">
		<BackButton href={back} label={backLabel} />
		<span class="kind">Définition</span>
	</div>
	<div class="word">
		{#if sheet.drawing}<Drawing name={sheet.drawing} size={136} />{/if}
		<div>
			<h1 style:--letters={letters}>{sheet.title}</h1>
			<p>{sheet.gender}</p>
		</div>
	</div>
	<blockquote>« {typeset(sheet.definition!)} »</blockquote>
</header>

<style>
	header {
		background: var(--color-linen);
		color: var(--color-ink);
	}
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
		display: flex;
		align-items: flex-end;
		gap: 18px;
		padding: 26px var(--gutter) 30px;
	}
	.word > div {
		flex: 1;
		min-width: 0;
		text-align: right;
	}
	h1 {
		font-size: min(40px, (min(100vw, var(--page-width)) - 136px - 18px - 2 * var(--gutter)) / (var(--letters) * 0.72));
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
		padding: 32px var(--gutter) 34px;
		background: var(--color-brown);
		color: #fff;
		font: 400 25px/1.34 var(--font-display);
		letter-spacing: -0.012em;
		text-align: center;
		text-wrap: balance;
	}
</style>
