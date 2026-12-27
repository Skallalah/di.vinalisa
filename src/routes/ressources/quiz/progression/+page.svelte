<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import { formatDay, typeset } from '#lib/domain/format.ts';
	import { mistakes, rightCount, scoreByTheme, type QuizResult } from '#lib/domain/quiz-progress.ts';
	import { questionPool, quizThemes } from '#lib/domain/quiz.ts';
	import { link } from '#lib/paths.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import { quizProgressState } from '#lib/state/quiz-progress.svelte.ts';

	const results = $derived(quizProgressState.results);
	const scores = $derived(scoreByTheme(results));
	const total = $derived(scores.reduce((sum, { total }) => sum + total, 0));
	const right = $derived(scores.reduce((sum, { right }) => sum + right, 0));
	const percentOf = (part: number, whole: number) => Math.round((part / whole) * 100);

	const topics = $derived(new Map(questionPool(notebookState.wines).map((topic) => [topic.key, topic])));
	/** Une question peut avoir disparu depuis, avec la bouteille qu'elle montrait. */
	const toReview = $derived(mistakes(results).flatMap((key) => topics.get(key) ?? []));
	const titleOf = (id: string) => quizThemes.find((theme) => theme.id === id)!.title;
	function themesOf({ answers }: QuizResult) {
		const played = [...new Set(answers.map(({ theme }) => theme))];
		return played.length === quizThemes.length ? 'Tout mélangé' : played.map(titleOf).join(', ');
	}
</script>

<svelte:head><title>Ma progression | Di.Vinalisa</title></svelte:head>

<PageMood universe="quiz">
	<PlainHeader title="Ma progression" back="/ressources/quiz" backLabel="Retour au quiz" isIndex />
	<div class="body">
		{#if total}
			<p class="total"><b>{percentOf(right, total)}&nbsp;%</b><span>de bonnes réponses,<br />{right} sur {total}</span></p>
			<section>
				<h2>Par thème</h2>
				<ul class="themes">
					{#each scores as { theme, right, total } (theme)}
						<li>
							<p><strong>{titleOf(theme)}</strong><span>{total ? `${right} sur ${total}` : 'Pas encore joué'}</span></p>
							<div class="bar"><i style:width="{total ? percentOf(right, total) : 0}%"></i></div>
						</li>
					{/each}
				</ul>
			</section>
			{#if toReview.length}
				<section>
					<h2>À revoir</h2>
					<ul class="review">
						{#each toReview as { key, prompt, subject, answer, href } (key)}
							<li><a href={link(href)}><span>{typeset(prompt)} {subject ? typeset(subject) : ''}</span><strong>{answer}</strong></a></li>
						{/each}
					</ul>
					<a class="replay" href={link('/ressources/quiz/partie?revoir&n=20')}>Rejouer mes erreurs</a>
				</section>
			{/if}
			<section>
				<h2>Mes quiz</h2>
				<ol>
					{#each results.slice(0, 10) as result (result.id)}
						<li><span><strong>{themesOf(result)}</strong>{formatDay(result.date)}</span><b>{rightCount(result)}<small>/{result.answers.length}</small></b></li>
					{/each}
				</ol>
			</section>
		{:else}
			<p class="empty">Tes scores s’afficheront ici après ton premier quiz.</p>
			<a class="replay" href={link('/ressources/quiz')}>Choisir un quiz</a>
		{/if}
	</div>
</PageMood>

<style>
	.body {
		padding: 0 var(--gutter) 48px;
	}
	.total {
		display: flex;
		align-items: flex-end;
		gap: 16px;
		padding-top: 18px;
		font: italic 400 20px/1.15 var(--font-accent);
	}
	.total b {
		font: 400 clamp(96px, 29vw, 140px)/0.75 var(--font-display);
		letter-spacing: -0.07em;
		font-variant-numeric: lining-nums;
	}
	section {
		margin-top: 44px;
	}
	h2 {
		margin-bottom: 14px;
		font: 800 21px/1.15 var(--font-ui);
	}
	.themes {
		display: grid;
		gap: 18px;
	}
	.themes p {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		font-weight: 600;
	}
	strong {
		font: 400 25px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.bar {
		height: 8px;
		margin-top: 8px;
		background: rgb(255 255 255 / 0.5);
	}
	.bar i {
		display: block;
		height: 100%;
		background: #000;
	}
	.review a {
		display: grid;
		gap: 5px;
		padding-block: 14px;
		border-top: 1px solid var(--rule);
		line-height: 1.3;
	}
	.replay {
		display: grid;
		place-items: center;
		min-height: 58px;
		margin-top: 16px;
		border-radius: 999px;
		background: #000;
		color: #fff;
		font-weight: 800;
	}
	ol li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding-block: 12px;
		border-top: 1px solid var(--rule);
	}
	ol strong {
		display: block;
	}
	ol b {
		font: 400 40px/1 var(--font-display);
		font-variant-numeric: lining-nums;
	}
	small {
		font-size: 22px;
	}
	.empty {
		font: 400 28px/1.15 var(--font-display);
		letter-spacing: -0.02em;
	}
</style>
