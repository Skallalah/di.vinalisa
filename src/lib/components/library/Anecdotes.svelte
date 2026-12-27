<script lang="ts">
	import { anecdotes } from '#lib/domain/anecdotes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import Drawing from '../Drawing.svelte';
	import RichText from '../RichText.svelte';

	/** Les infographies « Anecdotes », l'une sous l'autre : un portrait, un titre, une date, l'histoire. */
</script>

<ol>
	{#each anecdotes as { date, title, drawing, text } (date)}
		<li>
			<Drawing name={drawing} size={138} />
			<div class="head"><h2>{typeset(title)}</h2><b>{typeset(date)}</b></div>
			<div class="text"><RichText {text} /></div>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		gap: 16px;
		margin-inline: calc(12px - var(--gutter));
	}
	li {
		display: grid;
		grid-template-columns: 138px 1fr;
		align-items: center;
		gap: 22px 14px;
		padding: 28px 20px 26px;
		background: var(--color-linen);
		color: var(--color-wine);
	}
	li > :global(i) {
		color: var(--color-ink);
	}
	.head {
		text-align: center;
	}
	h2 {
		font-size: 19px;
		line-height: 1.12;
		letter-spacing: -0.015em;
		text-transform: uppercase;
		color: #9c4d46;
	}
	b {
		display: block;
		margin-top: 10px;
		font: 400 44px/0.95 var(--font-display);
		letter-spacing: -0.04em;
		font-variant-numeric: lining-nums;
		white-space: nowrap;
	}
	.text {
		grid-column: 1 / -1;
		font-size: 17px;
		line-height: 1.45;
	}
</style>
