import { expect, it } from 'vitest';
import { createQuiz, questionPool, quizThemes, type QuizTheme } from './quiz.ts';
import { findWine, tastedWines } from './tasted-wines.ts';

const pool = questionPool(tastedWines);
const all = quizThemes.map(({ id }) => id);

it('chaque thème a de quoi remplir un quiz de dix questions', () => {
	expect(all).toEqual(['bottles', 'regions', 'markers', 'resources']);
	for (const theme of all) expect(pool.filter((question) => question.theme === theme).length, theme).toBeGreaterThanOrEqual(10);
});
it('chaque question a une adresse unique, une fiche où réviser et trois mauvaises réponses au moins', () => {
	expect(new Set(pool.map(({ key }) => key)).size).toBe(pool.length);
	for (const { key, answer, others, href } of pool) {
		expect(others, key).not.toContain(answer);
		expect(new Set(others).size, key).toBeGreaterThanOrEqual(3);
		expect(href, key).toMatch(/^\/(ressources|regions|collection)\//);
	}
});
it('ne donne jamais la réponse dans la question', () => {
	for (const { key, prompt, subject, answer } of pool) expect(`${prompt} ${subject ?? ''}`.toLowerCase(), key).not.toContain(answer.toLowerCase());
});
it('pose le nombre de questions voulu, quatre réponses dont une juste, et se rejoue à l’identique', () => {
	const quiz = createQuiz(pool, { themes: ['bottles'], count: 5 }, 'lundi');
	expect(quiz).toHaveLength(5);
	expect(new Set(quiz.map(({ subject }) => subject)).size).toBe(5);
	for (const { options, answer, theme } of quiz) {
		expect(theme).toBe('bottles');
		expect(options).toHaveLength(4);
		expect(options.filter((option) => option === answer)).toHaveLength(1);
	}
	expect(createQuiz(pool, { themes: ['bottles'], count: 5 }, 'lundi')).toEqual(quiz);
	expect(createQuiz(pool, { themes: ['bottles'], count: 5 }, 'mardi')).not.toEqual(quiz);
});
it('partage les questions entre les thèmes choisis', () => {
	const themes: QuizTheme[] = ['regions', 'markers'];
	const quiz = createQuiz(pool, { themes, count: 10 }, 'a');
	for (const theme of themes) expect(quiz.filter((question) => question.theme === theme)).toHaveLength(5);
	expect(createQuiz(pool, { themes: all, count: 20 }, 'a')).toHaveLength(20);
});
it('peut ne reprendre que certaines questions', () => {
	const keys = pool.slice(0, 3).map(({ key }) => key);
	expect(createQuiz(pool, { themes: all, count: 10, keys }, 'a').map(({ key }) => key).sort()).toEqual([...keys].sort());
});
it('n’interroge pas sur ce qu’on ignore, ni sur un cépage secondaire', () => {
	const ofBottles = (...wines: Parameters<typeof questionPool>[0]) => questionPool(wines).filter(({ theme }) => theme === 'bottles');
	expect(ofBottles(findWine('gouyats')!).map(({ key }) => key)).toEqual(['bottles/grape/gouyats']);
	expect(ofBottles({ id: 'x', title: 'X', type: 'red', grapes: [] })).toEqual([]);
	expect(ofBottles(findWine('creisses')!).find(({ key }) => key.includes('grape'))!.others).not.toContain('Cabernet Sauvignon');
});
it('n’interroge pas sur une production dont les parts ne font pas 100 %', () => {
	expect(pool.some(({ key }) => key === 'regions/production/Provence')).toBe(true);
	expect(pool.some(({ key }) => key === 'regions/production/Bourgogne')).toBe(false);
});
