import { expect, it } from 'vitest';
import { createQuiz } from './quiz.ts';
import { findWine, tastedWines } from './tasted-wines.ts';

it('pose cinq questions différentes, dont la réponse est vraie et proposée', () => {
	const quiz = createQuiz(tastedWines, 'lundi');
	expect(quiz).toHaveLength(5);
	expect(new Set(quiz.map(({ wine }) => wine.id)).size).toBe(5);
	for (const { kind, options, answer, wine } of quiz) {
		expect(options.filter((option) => option === answer)).toHaveLength(1);
		expect(options).toHaveLength(4);
		if (kind === 'region') expect(wine.region).toBe(answer);
	}
	expect(createQuiz(tastedWines, 'lundi')).toEqual(quiz);
	expect(createQuiz(tastedWines, 'mardi')).not.toEqual(quiz);
});
it('ne donne jamais la réponse dans la question', () => {
	for (const seed of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'])
		for (const { wine, answer } of createQuiz(tastedWines, seed))
			expect(`${wine.title} ${wine.estate ?? ''}`.toLowerCase()).not.toContain(answer.toLowerCase());
});
it('n’interroge pas sur ce qu’on ignore, ni sur un cépage secondaire', () => {
	expect(createQuiz([findWine('gouyats')!], 'a').every(({ kind }) => kind === 'grape')).toBe(true);
	expect(createQuiz([{ id: 'x', title: 'X', type: 'red', grapes: [] }], 'a')).toEqual([]);
	for (const seed of ['a', 'b', 'c', 'd'])
		for (const { kind, options } of createQuiz([findWine('creisses')!], seed))
			if (kind === 'grape') expect(options).not.toContain('Cabernet Sauvignon');
});
