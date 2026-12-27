import type { QuizResult } from '../domain/quiz-progress.ts';
import { readQuizResults, writeQuizResults } from '../storage/quiz-storage.ts';
import { browserStorage } from './browser-storage.ts';

const storage = browserStorage();
let results = $state.raw<readonly QuizResult[]>(readQuizResults(storage));

export const quizProgressState = {
	/** Les quiz joués, le plus récent d'abord. */
	get results() {
		return results;
	},
	add(result: QuizResult) {
		results = [result, ...results];
		writeQuizResults(storage, results);
	}
};
