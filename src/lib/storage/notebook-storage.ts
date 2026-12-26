import type { TastingNote } from '../domain/tasting-note.ts';
import { isRecord, restoreDraft } from './note-validation.ts';

const storageKey = 'divinalisa.notebook.v1';

export type SaveOutcome = 'saved' | 'saved-without-photo' | 'memory-only';

function restoreNote(value: unknown): TastingNote | null {
	const draft = restoreDraft(value);
	if (!draft || draft.rating === null || !isRecord(value) || typeof value.savedAt !== 'string') return null;
	return { ...draft, rating: draft.rating, savedAt: value.savedAt };
}

export function readNotebook(storage: Pick<Storage, 'getItem'>): TastingNote[] {
	try {
		const content: unknown = JSON.parse(storage.getItem(storageKey) ?? '[]');
		return Array.isArray(content) ? content.map(restoreNote).filter((note) => note !== null) : [];
	} catch {
		return [];
	}
}

/** Écrit le carnet, fiche la plus récente en tête. Si la place manque, c'est sa photo qu'on sacrifie. */
export function writeNotebook(
	storage: Pick<Storage, 'setItem'>,
	notes: readonly TastingNote[]
): { outcome: SaveOutcome; notes: readonly TastingNote[] } {
	const tryWrite = (candidate: readonly TastingNote[]) => {
		try {
			storage.setItem(storageKey, JSON.stringify(candidate));
			return true;
		} catch {
			return false;
		}
	};
	if (tryWrite(notes)) return { outcome: 'saved', notes };
	const [latest, ...others] = notes;
	if (latest?.identity.photo) {
		const lighter = [{ ...latest, identity: { ...latest.identity, photo: '' } }, ...others];
		if (tryWrite(lighter)) return { outcome: 'saved-without-photo', notes: lighter };
	}
	return { outcome: 'memory-only', notes };
}
