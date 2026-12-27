<script lang="ts">
	import BottleStage from '#lib/components/BottleStage.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import { eveningMood, wineMoods } from '#lib/design/palettes.ts';
	import { createQuiz } from '#lib/domain/quiz.ts';
	import { createId } from '#lib/state/create-id.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const start = () => createQuiz(notebookState.wines.filter(({ imagePath }) => imagePath), createId());

	let quiz = $state.raw(start());
	let index = $state(0);
	let choice = $state('');
	let score = $state(0);
	const question = $derived(quiz.at(index));
	const isRight = $derived(!!question && choice === question.answer);
	const mood = $derived(choice && question ? wineMoods[question.wine.type] : eveningMood);

	function answer(option: string) {
		if (choice || !question) return;
		choice = option;
		if (option === question.answer) score++;
	}
	function advance() {
		index++;
		choice = '';
	}
	function replay() {
		quiz = start();
		index = score = 0;
		choice = '';
	}
</script>

<svelte:head><title>Quiz | Di.Vinalisa</title></svelte:head>

<div class="screen" style:color={mood.textColor}>
	<LivingGradient palette={mood.palette} />
	<header>
		<a href="/ressources/rubrique/deguster" aria-label="Quitter le quiz"><Icon name="close" /></a>
		{#if question}<span>Question {index + 1} sur {quiz.length}</span>{/if}
	</header>
	{#if question}
		{#key question}
			<div class={{ bottle: true, lit: choice }}><BottleStage wine={question.wine} /></div>
			<div class="ask">
				<h1>{question.kind === 'region' ? 'De quelle région vient-il ?' : 'Quel est son cépage principal ?'}</h1>
				<p>{question.wine.title}{question.wine.estate ? `, ${question.wine.estate}` : ''}</p>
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
			<p>{score === quiz.length ? 'Tu connais ta cave par cœur.' : score > quiz.length / 2 ? 'Belle mémoire. Les autres attendent dans ta collection.' : 'Rouvre quelques bouteilles de ta collection, puis reviens.'}</p>
			<button onclick={replay}>Rejouer</button>
			<a href="/collection">Voir ma collection</a>
		</div>
	{/if}
</div>

<style>
	.screen {
		position: relative;
		display: flex;
		flex-direction: column;
		height: calc(100svh - var(--bottom-height));
		min-height: 590px;
		padding: 0 var(--gutter) 16px;
		overflow: hidden;
		transition: color var(--motion-slow);
	}
	.screen > :not(:global(.gradient)) {
		position: relative;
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
	.bottle {
		flex: 1;
		min-height: 100px;
		margin-block: 4px 12px;
		filter: brightness(0) drop-shadow(0 0 26px rgb(255 214 190 / 0.4));
		animation: enter var(--motion-slow) var(--motion-ease-out);
		transition: filter var(--motion-slow);
	}
	/* Hors du flux : Safari mesure sinon la photo à sa taille d'origine et la décale. */
	.bottle > :global(*) {
		position: absolute;
		left: 50%;
		translate: -50%;
	}
	.lit {
		filter: none;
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
		background: #fff;
		color: var(--color-wine);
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
