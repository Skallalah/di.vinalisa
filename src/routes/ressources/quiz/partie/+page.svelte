<script lang="ts">
	import { page } from '$app/state';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import StepDots from '#lib/components/StepDots.svelte';
	import QuizPicture from '#lib/components/quiz/QuizPicture.svelte';
	import { typeset } from '#lib/domain/format.ts';
	import { mistakes, type QuizAnswer } from '#lib/domain/quiz-progress.ts';
	import { createQuiz, questionPool, quizThemes } from '#lib/domain/quiz.ts';
	import { link } from '#lib/paths.ts';
	import { createId } from '#lib/state/create-id.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import { quizProgressState } from '#lib/state/quiz-progress.svelte.ts';

	/** `?themes=regions,markers&n=10`, ou `?revoir` pour ne reprendre que ses erreurs. */
	const asked = page.url.searchParams;
	const isReview = asked.has('revoir');
	const wanted = (asked.get('themes') ?? '').split(',');
	const chosen = quizThemes.filter(({ id }) => !isReview && wanted.includes(id)).map(({ id }) => id);
	const themes = chosen.length ? chosen : quizThemes.map(({ id }) => id);
	const count = Math.min(Math.max(Math.trunc(Number(asked.get('n'))) || 5, 1), 20);
	const start = () =>
		createQuiz(
			questionPool(notebookState.wines.filter(({ imagePath }) => imagePath)),
			{ themes, count, keys: isReview ? mistakes(quizProgressState.results) : undefined },
			createId()
		);

	let quiz = $state.raw(start());
	let index = $state(0);
	let choice = $state('');
	let answers = $state.raw<readonly QuizAnswer[]>([]);
	const question = $derived(quiz.at(index));
	const isRight = $derived(!!question && choice === question.answer);
	const score = $derived(answers.filter(({ isRight }) => isRight).length);

	function answer(option: string) {
		if (choice || !question) return;
		choice = option;
		answers = [...answers, { key: question.key, theme: question.theme, isRight: option === question.answer }];
		// Rangé dès la dernière réponse : quitter avant l'écran du score ne la perd pas.
		if (answers.length === quiz.length) quizProgressState.add({ id: createId(), date: new Date().toISOString(), answers });
	}
	function advance() {
		index++;
		choice = '';
	}
	function replay() {
		quiz = start();
		index = 0;
		answers = [];
		choice = '';
	}
</script>

<svelte:head><title>Quiz | Di.Vinalisa</title></svelte:head>

<PageMood universe="quiz">
<div class="screen">
	<header>
		<a href={link('/ressources/quiz')} aria-label="Quitter le quiz"><Icon name="close" /></a>
		{#if question}<span class="visually-hidden">Question {index + 1} sur {quiz.length}</span><StepDots count={quiz.length} current={index} />{/if}
	</header>
	{#if question}
		{#key question}
			{#if question.picture.kind !== 'none'}
				<div class={{ picture: true, lit: choice, bottle: question.picture.kind === 'bottle' }}><QuizPicture picture={question.picture} /></div>
			{/if}
			<div class="ask">
				<h1>{typeset(question.prompt)}</h1>
				{#if question.subject}<p class={{ long: question.subject.length > 60 }}>{typeset(question.subject)}</p>{/if}
			</div>
			<ul>
				{#each question.options as option (option)}
					<li>
						<button
							class={{ right: choice && option === question.answer, wrong: choice === option && !isRight }}
							aria-disabled={!!choice}
							onclick={() => answer(option)}
						>
							{option}
						</button>
					</li>
				{/each}
			</ul>
		{/key}
		<div class="verdict" aria-live="polite">
			{#if choice}
				<strong>{isRight ? 'Bien vu' : `C’était ${question.answer}`}</strong>
				<button onclick={advance}>{index === quiz.length - 1 ? 'Voir mon score' : 'Suivante'}</button>
			{/if}
		</div>
	{:else if quiz.length}
		<div class="end">
			<h1>{score}<small>sur {quiz.length}</small></h1>
			<p>{score === quiz.length ? 'Un sans-faute.' : score > quiz.length / 2 ? 'Belle mémoire. Tes erreurs t’attendent dans ta progression.' : 'Relis les fiches de tes erreurs, puis reviens.'}</p>
			{#if !isReview}<button onclick={replay}>Rejouer</button>{/if}
			<a href={link('/ressources/quiz/progression')}>Voir ma progression</a>
		</div>
	{:else}
		<div class="end">
			<p>{isReview ? 'Plus aucune erreur à revoir.' : 'Pas encore de question sur ce thème.'}</p>
			<a href={link('/ressources/quiz')}>Choisir un quiz</a>
		</div>
	{/if}
</div>
</PageMood>

<style>
	.screen {
		position: relative;
		display: flex;
		flex-direction: column;
		height: calc(100svh - var(--bottom-height));
		min-height: 590px;
		padding: 0 var(--gutter) 16px;
		overflow: hidden;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: calc(12px + env(safe-area-inset-top));
		margin-left: -10px;
		font-weight: 700;
	}
	header a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
	}
	.picture {
		position: relative;
		flex: 1;
		min-height: 100px;
		margin-block: 4px 12px;
		animation: enter var(--motion-slow) var(--motion-ease-out);
		transition: filter var(--motion-slow);
	}
	/* La bouteille mystère : une silhouette, qui s'éclaire avec la réponse. */
	.bottle:not(.lit) {
		filter: brightness(0) drop-shadow(0 0 26px rgb(255 255 255 / 0.55));
	}
	h1 {
		font-size: clamp(32px, 9.400vw, 46px);
		line-height: 0.96;
		letter-spacing: -0.04em;
	}
	.ask p {
		margin-top: 6px;
		font: italic 400 20px/1.15 var(--font-accent);
	}
	/* Sans image, la question se tient au milieu de l'écran. */
	header + .ask {
		margin-block: auto;
	}
	.ask .long {
		margin-top: 16px;
		font: 400 25px/1.3 var(--font-display);
	}
	ul {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
		margin-top: 14px;
	}
	ul button {
		width: 100%;
		min-height: 56px;
		padding: 6px 10px;
		border-radius: 18px;
		background: #fff;
		color: #000;
		font-weight: 700;
		line-height: 1.15;
		transition: opacity var(--motion-base), transform var(--motion-base) var(--motion-spring);
	}
	ul button:active {
		transform: scale(0.96);
	}
	ul [aria-disabled='true']:not(.right, .wrong) {
		opacity: 0.45;
	}
	.right {
		background: #000;
		color: #fff;
		transform: scale(1.03);
	}
	.right::before {
		content: '✓ ';
	}
	.wrong {
		text-decoration: line-through 2px;
	}
	.verdict {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-height: 66px;
		padding-top: 12px;
	}
	.verdict strong {
		font: 400 25px/1.05 var(--font-display);
		letter-spacing: -0.02em;
	}
	.verdict button,
	.end button {
		flex: none;
		min-height: 52px;
		padding-inline: 26px;
		border-radius: 999px;
		background: #000;
		color: #fff;
		font-weight: 800;
	}
	.end {
		display: grid;
		justify-items: start;
		gap: 16px;
		margin-block: auto;
		animation: enter var(--motion-slow) var(--motion-ease-out);
	}
	.end h1 {
		font-size: clamp(180px, 62vw, 290px);
		line-height: 0.75;
		letter-spacing: -0.08em;
		font-variant-numeric: lining-nums;
	}
	.end small {
		margin-left: 20px;
		font: italic 400 30px/1 var(--font-accent);
		letter-spacing: 0;
	}
	.end p {
		max-width: 24ch;
		margin-top: 14px;
		font: 400 28px/1.12 var(--font-display);
		letter-spacing: -0.02em;
	}
	.end button {
		background: var(--color-ink);
		color: #fff;
	}
	.end a {
		display: grid;
		place-items: center;
		min-height: 44px;
		font-weight: 700;
		text-decoration: underline 2px;
		text-underline-offset: 5px;
	}
	@keyframes enter {
		from {
			opacity: 0;
			transform: translateX(70px) rotate(5deg);
		}
	}
</style>
