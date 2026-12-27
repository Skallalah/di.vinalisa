import { quizThemes, type QuizTheme } from './quiz.ts';

export interface QuizAnswer {
	key: string;
	theme: QuizTheme;
	isRight: boolean;
}
export interface QuizResult {
	id: string;
	date: string;
	answers: readonly QuizAnswer[];
}
export interface ThemeScore {
	theme: QuizTheme;
	right: number;
	total: number;
}

export const rightCount = ({ answers }: Pick<QuizResult, 'answers'>) => answers.filter(({ isRight }) => isRight).length;

export function scoreByTheme(results: readonly QuizResult[]): ThemeScore[] {
	const answers = results.flatMap(({ answers }) => answers);
	return quizThemes.map(({ id }) => {
		const own = answers.filter(({ theme }) => theme === id);
		return { theme: id, right: rightCount({ answers: own }), total: own.length };
	});
}

/** Les questions ratées la dernière fois qu'on les a vues. `results` : le plus récent d'abord. */
export function mistakes(results: readonly QuizResult[]): string[] {
	const latest = new Map<string, boolean>();
	for (const { answers } of results) for (const { key, isRight } of answers) if (!latest.has(key)) latest.set(key, isRight);
	return [...latest].flatMap(([key, isRight]) => (isRight ? [] : [key]));
}
