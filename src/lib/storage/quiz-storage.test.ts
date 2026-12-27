import { expect, it } from 'vitest';
import { readQuizResults, writeQuizResults } from './quiz-storage.ts';

function memory(value?: string) {
	let kept = value ?? null;
	return { getItem: () => kept, setItem: (_: string, next: string) => void (kept = next) };
}
const result = { id: 'a', date: '2026-12-27T10:00:00.000Z', answers: [{ key: 'r1', theme: 'regions' as const, isRight: true }] };

it('garde les quiz joués, le plus récent d’abord, dans la limite de cent', () => {
	const storage = memory();
	writeQuizResults(storage, Array.from({ length: 120 }, (_, index) => ({ ...result, id: `${index}` })));
	const kept = readQuizResults(storage);
	expect([kept.length, kept[0]]).toEqual([100, { ...result, id: '0' }]);
});
it('ignore ce qui est abîmé, sans perdre le reste', () => {
	expect(readQuizResults(memory('{'))).toEqual([]);
	expect(readQuizResults(memory(JSON.stringify([result, { id: 3 }, null, { ...result, answers: [{ key: 'x', theme: 'autre', isRight: true }] }])))).toEqual([result]);
});
