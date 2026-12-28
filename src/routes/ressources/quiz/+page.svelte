<script lang="ts">
	import { goto } from '$app/navigation';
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
	<PlainHeader title="Quiz" lead="Choisis tes thèmes" back="/ressources" backLabel="Retour aux ressources" isIndex />
	<div class="body">
		<ul aria-label="Thèmes">
			{#each quizThemes as { id, title, lead }, index (id)}
				<li>
					<button aria-pressed={themes.includes(id)} onclick={() => toggle(id)}>
						<i>{#if themes.includes(id)}<Icon name="check" size={22} />{/if}</i>
						<span><strong>{title}</strong>{lead}</span>
						{#if scores[index].total}<b>{Math.round((scores[index].right / scores[index].total) * 100)}&nbsp;%</b>{/if}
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
</PageMood>

<style>
	.body {
		padding: 0 var(--gutter) 32px;
	}
	li button {
		display: flex;
		align-items: center;
		gap: 16px;
		width: 100%;
		padding-block: 14px 16px;
		border-top: 1px solid var(--rule);
		text-align: left;
	}
	i {
		flex: none;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border: 2px solid #000;
		border-radius: 50%;
	}
	[aria-pressed='true'] i {
		background: #000;
		color: #fff;
	}
	li span {
		flex: 1;
		font: italic 400 17px/1.25 var(--font-accent);
	}
	li strong {
		color: var(--title);
	}
	strong {
		display: block;
		font: 400 30px/1.02 var(--font-display);
		letter-spacing: -0.03em;
	}
	b {
		font: 400 27px/1 var(--font-display);
		font-variant-numeric: lining-nums;
	}
	.counts {
		display: flex;
		align-items: center;
		gap: 10px;
		padding-block: 22px;
		border-top: 1px solid var(--rule);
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
		min-height: 54px;
		margin-top: 8px;
		font-weight: 700;
	}
</style>
