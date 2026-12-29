<script lang="ts">
	import { anecdotes } from '#lib/domain/anecdotes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import Drawing from '../Drawing.svelte';
	import RichText from '../RichText.svelte';
	import Page from './Page.svelte';

	/** Les infographies « Anecdotes », une par page : un portrait, une date, un titre, l'histoire. En blanc, à même la terre cuite. */
</script>

{#each anecdotes as { date, title, drawing, text }, index (date)}
	<Page kind="Anecdotes">
		{#if !index}<h1 class="visually-hidden">Anecdotes</h1>{/if}
		<article>
			<Drawing name={drawing} size={214} />
			<b>{typeset(date)}</b>
			<h2>{typeset(title)}</h2>
			<div class="text"><RichText {text} /></div>
		</article>
	</Page>
{/each}

<style>
	article {
		display: grid;
		justify-items: center;
		text-align: center;
	}
	article > :global(i) {
		width: min(214px, 25svh);
		height: min(214px, 25svh);
	}
	b {
		margin-top: 14px;
		font: 400 clamp(62px, 18vw, 78px)/0.9 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	h2 {
		margin-top: 12px;
		font-size: 23px;
		line-height: 1.1;
		letter-spacing: -0.01em;
		text-transform: uppercase;
	}
	/* Du blanc sur la terre cuite : le texte est assez grand pour s'y lire. */
	.text {
		margin-top: 20px;
		font: 500 20px/1.36 var(--font-ui);
		text-wrap: pretty;
	}
	@media (max-height: 720px) {
		h2 {
			font-size: 20px;
		}
		.text {
			margin-top: 14px;
			font-size: 18px;
		}
	}
</style>
