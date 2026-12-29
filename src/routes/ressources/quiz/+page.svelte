<script lang="ts">
	import { goto } from '$app/navigation';
	import Drawing from '#lib/components/Drawing.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import { scoreByTheme } from '#lib/domain/quiz-progress.ts';
	import { quizThemes, type QuizTheme } from '#lib/domain/quiz.ts';
	import { link } from '#lib/paths.ts';
	import { quizProgressState } from '#lib/state/quiz-progress.svelte.ts';
	import type { Snapshot } from './$types';

	/** On compose son quiz : un ou plusieurs thèmes, un nombre de questions. Rien de choisi : tout est mélangé. */
	const counts = [5, 10, 20];
	let themes = $state<QuizTheme[]>([]);
	let count = $state(5);
	const scores = $derived(scoreByTheme(quizProgressState.results));

	const toggle = (theme: QuizTheme) => (themes = themes.includes(theme) ? themes.filter((other) => other !== theme) : [...themes, theme]);
	const play = () => goto(link(`/ressources/quiz/partie?themes=${themes.join(',')}&n=${count}`));

	export const snapshot: Snapshot<[QuizTheme[], number]> = {
		capture: () => [$state.snapshot(themes), count],
		restore: ([kept, length]) => ([themes, count] = [kept, length])
	};
</script>

<svelte:head><title>Quiz | Di.Vinalisa</title></svelte:head>

<PageMood universe="quiz" band="quiz">
<div class="screen">
	<PlainHeader title="Quiz" lead="Choisis tes thèmes" back="/ressources" backLabel="Retour aux ressources" isIndex isInline />
	<div class="body">
		<ul aria-label="Thèmes">
			{#each quizThemes as { id, title, lead, drawing }, index (id)}
				<li>
					<button aria-pressed={themes.includes(id)} onclick={() => toggle(id)}>
						<Drawing name={drawing} size={92} />
						<strong>{title}</strong>
						<span class="visually-hidden">{lead}</span>
						{#if themes.includes(id)}<b><Icon name="check" size={22} /></b>
						{:else if scores[index].total}<b>{Math.round((scores[index].right / scores[index].total) * 100)}&nbsp;%</b>{/if}
					</button>
				</li>
			{/each}
		</ul>
		<div class="counts" role="group" aria-label="Nombre de questions">
			{#each counts as option (option)}<button aria-pressed={count === option} onclick={() => (count = option)}>{option}</button>{/each}
			<span>questions</span>
		</div>
		<button class="play" onclick={play}>{themes.length ? 'Lancer le quiz' : 'Tout mélanger'}</button>
		<a href={link('/ressources/quiz/progression')}>Ma progression<Icon name="next" /></a>
	</div>
</div>
</PageMood>

<style>
	.screen {
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--bottom-height));
	}
	.body {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding: 0 var(--gutter) 26px;
	}
	/* Quatre tuiles penchées comme le logo : on touche celles qu'on veut jouer. */
	ul {
		flex: 1;
		display: grid;
		grid-template: 1fr 1fr / 1fr 1fr;
		gap: 14px;
		padding-inline: 4px;
	}
	li {
		display: grid;
		min-height: 146px;
	}
	li button {
		position: relative;
		z-index: 0;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 12px;
		padding: 12px 6px;
		transition:
			color var(--motion-base),
			scale var(--motion-base) var(--motion-spring);
	}
	li button::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0;
		border-radius: 18px;
		background: rgb(255 255 255 / 0.3);
		transform: skewX(-5deg);
		transition: background var(--motion-base);
	}
	li button:active {
		scale: 0.95;
	}
	li :global([data-drawing]) {
		transition: transform var(--motion-base) var(--motion-spring);
	}
	li [aria-pressed='true'] {
		--solid-ink: var(--color-terracotta);
		color: #fff;
	}
	li [aria-pressed='true']::before {
		background: var(--color-wine);
	}
	li [aria-pressed='true'] :global([data-drawing]) {
		transform: scale(1.1) rotate(-5deg);
	}
	strong {
		font: 400 24px/1 var(--font-display);
		letter-spacing: -0.025em;
	}
	b {
		position: absolute;
		top: 10px;
		right: 14px;
		font: 400 20px/1.1 var(--font-display);
		font-variant-numeric: lining-nums;
	}
	.counts {
		display: flex;
		align-items: center;
		gap: 10px;
		padding-block: 20px;
		font-weight: 700;
	}
	.counts button {
		width: 58px;
		height: 48px;
		border-radius: 999px;
		background: rgb(255 255 255 / 0.4);
		font-weight: 800;
	}
	.counts [aria-pressed='true'] {
		background: #000;
		color: #fff;
	}
	.play {
		width: 100%;
		min-height: 60px;
		border-radius: 999px;
		background: #000;
		color: #fff;
		font-size: 18px;
		font-weight: 800;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	.play:active {
		scale: 0.97;
	}
	a {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-height: 48px;
		margin-top: 4px;
		font-weight: 700;
	}
</style>
