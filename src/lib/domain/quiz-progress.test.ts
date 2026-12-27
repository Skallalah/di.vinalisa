import { expect, it } from 'vitest';
import { mistakes, scoreByTheme, type QuizResult } from './quiz-progress.ts';

const result = (id: string, answers: [string, 'regions' | 'bottles', boolean][]): QuizResult => ({
	id, date: '2026-12-27T10:00:00.000Z', answers: answers.map(([key, theme, isRight]) => ({ key, theme, isRight }))
});
/** Le plus récent d'abord. */
const results = [result('b', [['r1', 'regions', true], ['r2', 'regions', false]]), result('a', [['r1', 'regions', false], ['v1', 'bottles', true], ['r2', 'regions', true]])];

it('compte les bonnes réponses par thème, sans inventer de score là où l’on n’a pas joué', () => {
	expect(scoreByTheme(results)).toEqual([
		{ theme: 'bottles', right: 1, total: 1 }, { theme: 'regions', right: 2, total: 4 },
		{ theme: 'markers', right: 0, total: 0 }, { theme: 'resources', right: 0, total: 0 }
	]);
});
it('seule la dernière réponse décide de ce qui reste à revoir', () => {
	expect(mistakes(results)).toEqual(['r2']);
});
