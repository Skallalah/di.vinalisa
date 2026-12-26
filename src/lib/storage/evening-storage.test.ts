import { expect, it } from 'vitest';
import { demoGuests, demoWines } from '../domain/demo-evening.ts';
import { createEvening } from '../domain/evening.ts';
import { readEvening, readPlan, readResults, writeEvening, writePlan } from './evening-storage.ts';

const memory = (content: Record<string, string> = {}) => ({
	getItem: (key: string) => content[key] ?? null,
	setItem: (key: string, value: string) => void (content[key] = value),
	removeItem: (key: string) => void delete content[key]
});
const evening = createEvening({ id: 'e', role: 'guest', name: 'x', code: 'VIGNE', host: 'h', startedAt: '', wines: demoWines, expected: demoGuests });

it('retrouve la soirée telle quelle, puis l’oublie', () => {
	const storage = memory();
	writeEvening(storage, evening);
	expect(readEvening(storage)).toEqual(evening);
	writeEvening(storage, null);
	expect(readEvening(storage)).toBeNull();
});
it('retrouve une soirée en préparation', () => {
	const storage = memory();
	expect(readPlan(storage)).toBeNull();
	const plan = { name: 'Chez moi', date: '2026-12-31', wines: demoWines };
	writePlan(storage, plan);
	expect(readPlan(storage)).toEqual(plan);
	expect(readPlan(memory({ 'divinalisa.evening-plan.v1': '{"name":"x","wines":3}' }))).toBeNull();
});
it('ignore un contenu abîmé', () => {
	for (const text of ['{', '3', 'null', '{"phase":"tasting"}', JSON.stringify({ ...evening, round: 12 })])
		expect(readEvening(memory({ 'divinalisa.evening.v1': text }))).toBeNull();
	expect(readResults(memory({ 'divinalisa.evening-results.v1': '[{"id":"a","grapesFound":1},{"id":2},null]' }))).toHaveLength(1);
});
