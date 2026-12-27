<script lang="ts">
	import { anecdotes } from '#lib/domain/anecdotes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import Icon from '../Icon.svelte';

	/** Une histoire à la fois. */
	let index = $state(0);
	const story = $derived(anecdotes[index]);
	const go = (step: number) => (index = (index + step + anecdotes.length) % anecdotes.length);
</script>

<div class="story" aria-live="polite">
	{#key index}
		<div>
			<b>{typeset(story.figure)}</b>
			<h2>{typeset(story.title)}</h2>
			<p>{typeset(story.text)}</p>
		</div>
	{/key}
</div>
<div class="controls">
	<button aria-label="Anecdote précédente" onclick={() => go(-1)}><Icon name="back" /></button>
	<span>{index + 1} sur {anecdotes.length}</span>
	<button aria-label="Anecdote suivante" onclick={() => go(1)}><Icon name="next" /></button>
</div>

<style>
	.story {
		min-height: 330px;
	}
	.story > div {
		animation: turn var(--motion-slow) var(--motion-ease-out);
	}
	b {
		display: block;
		font: 400 clamp(76px, 23vw, 108px)/0.95 var(--font-display);
		letter-spacing: -0.06em;
		font-variant-numeric: lining-nums;
		white-space: nowrap;
		color: var(--accent);
	}
	h2 {
		margin: 16px 0 10px;
		font-size: 31px;
		letter-spacing: -0.03em;
	}
	p {
		font-size: 18px;
	}
	.controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-weight: 700;
	}
	button {
		display: grid;
		place-items: center;
		width: 54px;
		height: 54px;
		border-radius: 50%;
		background: var(--accent);
		color: var(--on-accent);
	}
	@keyframes turn {
		from {
			opacity: 0;
			transform: translateX(26px);
		}
	}
</style>
