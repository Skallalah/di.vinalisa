import type { QuizAnswer, QuizResult } from '../domain/quiz-progress.ts';
import { quizThemes } from '../domain/quiz.ts';
import { isRecord } from './note-validation.ts';

const resultsKey = 'divinalisa.quiz.v1';
const longest = 100;

const isAnswer = (value: unknown): value is QuizAnswer =>
	isRecord(value) && typeof value.key === 'string' && typeof value.isRight === 'boolean' && quizThemes.some(({ id }) => id === value.theme);
const isResult = (value: unknown): value is QuizResult =>
	isRecord(value) && typeof value.id === 'string' && typeof value.date === 'string' && !Number.isNaN(Date.parse(value.date)) && Array.isArray(value.answers) && value.answers.every(isAnswer);

/** Les quiz joués sur ce téléphone, le plus récent d'abord. */
export function readQuizResults(storage: Pick<Storage, 'getItem'>): QuizResult[] {
	try {
		const value: unknown = JSON.parse(storage.getItem(resultsKey) ?? '[]');
		return Array.isArray(value) ? value.filter(isResult) : [];
	} catch {
		return [];
	}
}
export function writeQuizResults(storage: Pick<Storage, 'setItem'>, results: readonly QuizResult[]) {
	try {
		storage.setItem(resultsKey, JSON.stringify(results.slice(0, longest)));
	} catch {
		// Stockage plein ou interdit : la progression vit le temps de la visite.
	}
}
