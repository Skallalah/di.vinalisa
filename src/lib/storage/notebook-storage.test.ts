import { expect, it } from 'vitest';
import { completeDraft } from '../domain/notebook.ts';
import { createDraft } from '../domain/tasting-note.ts';
import { readNotebook, writeNotebook } from './notebook-storage.ts';

function memoryStorage(limit = Infinity) {
	const items = new Map<string, string>();
	return {
		getItem: (key: string) => items.get(key) ?? null,
		setItem(key: string, value: string) {
			if (value.length > limit) throw new DOMException('plein', 'QuotaExceededError');
			items.set(key, value);
		}
	};
}
function noteWithPhoto(photo: string) {
	const draft = createDraft('red', 'n1', 'x');
	return completeDraft({ ...draft, rating: 4, identity: { ...draft.identity, photo } }, 'x')!;
}

it('relit les fiches enregistrées', () => {
	const storage = memoryStorage();
	expect(writeNotebook(storage, [noteWithPhoto('')]).outcome).toBe('saved');
	expect(readNotebook(storage)).toEqual([noteWithPhoto('')]);
});
it('garde la fiche sans sa photo quand le stockage est plein', () => {
	const storage = memoryStorage(2000);
	const result = writeNotebook(storage, [noteWithPhoto('data:image/jpeg;base64,' + 'A'.repeat(5000))]);
	expect(result.outcome).toBe('saved-without-photo');
	expect(readNotebook(storage)[0].identity.photo).toBe('');
});
it('signale un stockage refusé et ignore un contenu illisible', () => {
	expect(writeNotebook(memoryStorage(0), [noteWithPhoto('')]).outcome).toBe('memory-only');
	expect(readNotebook({ getItem: () => '{oups' })).toEqual([]);
	expect(readNotebook({ getItem: () => '[{"id":"x"}]' })).toEqual([]);
});
