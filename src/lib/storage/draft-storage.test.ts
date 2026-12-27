import { expect, test } from 'vitest';
import { finishFromLength } from '../domain/finish.ts';
import { createDraft } from '../domain/tasting-note.ts';
import { readDraft, writeDraft } from './draft-storage.ts';

const key = 'divinalisa.tasting-note-draft.v1';
const draft = createDraft('red', 'n1', '2026-12-26T20:00:00.000Z');

function memoryStorage(content?: string) {
	const entries = new Map<string, string>(content === undefined ? [] : [[key, content]]);
	return {
		entries,
		getItem: (name: string) => entries.get(name) ?? null,
		setItem: (name: string, value: string) => void entries.set(name, value),
		removeItem: (name: string) => void entries.delete(name)
	};
}
const blocked = () => {
	throw new Error('bloqué');
};

test('un brouillon écrit se relit à l’identique', () => {
	const storage = memoryStorage();
	expect(writeDraft(storage, draft)).toBe('saved');
	expect(readDraft(storage)).toEqual(draft);
});

test.each([
	['absent', undefined],
	['illisible', '{oops'],
	['null', 'null'],
	['incomplet', '{"id":1}'],
	['teinte inconnue', JSON.stringify({ ...draft, robe: { ...draft.robe, hue: 'bleu' } })],
	['réglage hors échelle', JSON.stringify({ ...draft, robe: { ...draft.robe, intensity: 9 } })],
	['teinte de rouge sur un blanc', JSON.stringify({ ...draft, color: 'white' })]
])('un contenu %s donne un départ à zéro', (_case, content) => {
	expect(readDraft(memoryStorage(content))).toBeNull();
});

test('un stockage bloqué ne fait pas échouer l’app', () => {
	expect(readDraft({ getItem: blocked })).toBeNull();
	expect(writeDraft({ setItem: blocked, removeItem: blocked }, draft)).toBe('memory-only');
});

test('écrire null efface le brouillon', () => {
	const storage = memoryStorage();
	writeDraft(storage, draft);
	expect(writeDraft(storage, null)).toBe('saved');
	expect(storage.entries.has(key)).toBe(false);
});

test('un brouillon de l’étape 1, limité à la robe, se rouvre complété', () => {
	const { id, color, robe, startedAt } = { ...draft, robe: { ...draft.robe, hue: 'tuile' } };
	const restored = readDraft(memoryStorage(JSON.stringify({ id, color, robe, startedAt })));
	expect(restored).toEqual({ ...draft, robe });
});

test('un arôme ou un réglage inconnu est écarté sans perdre la fiche', () => {
	const content = { ...draft, aromas: ['violette', 'licorne'], palate: { ...draft.palate, body: 12 }, rating: 7 };
	expect(readDraft(memoryStorage(JSON.stringify(content)))).toEqual({ ...draft, aromas: ['violette'] });
});

test('une ancienne fiche garde sa longueur, traduite en courbe', () => {
	const { finish: _, customAromas: __, ...old } = draft;
	const restored = readDraft(memoryStorage(JSON.stringify({ ...old, palate: { ...draft.palate, length: 5 } })));
	expect(restored?.finish).toEqual(finishFromLength(5));
	expect(restored?.palate).toEqual(draft.palate);
	expect(restored?.customAromas).toEqual([]);
});

test('une fiche notée sur douze secondes garde ses dix premières', () => {
	const content = { ...draft, finish: [9, 8, 7, 6, 5, 4, 3] };
	expect(readDraft(memoryStorage(JSON.stringify(content)))?.finish).toEqual([9, 8, 7, 6, 5, 4]);
});

test('une courbe abîmée est remplacée, les arômes écrits à la main sont gardés', () => {
	const content = { ...draft, finish: [1, 2, 99], customAromas: ['Miel', 4, ''] };
	expect(readDraft(memoryStorage(JSON.stringify(content)))).toEqual({ ...draft, customAromas: ['Miel'] });
});
