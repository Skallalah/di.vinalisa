import type { TastingNoteDraft } from '../domain/tasting-note.ts';
import { restoreDraft } from './note-validation.ts';

const storageKey = 'divinalisa.tasting-note-draft.v1';

export function readDraft(storage: Pick<Storage, 'getItem'>): TastingNoteDraft | null {
	try {
		return restoreDraft(JSON.parse(storage.getItem(storageKey) ?? 'null'));
	} catch {
		return null;
	}
}

/** Renvoie faux si le navigateur refuse l'écriture : la saisie continue alors en mémoire. */
export function writeDraft(
	storage: Pick<Storage, 'setItem' | 'removeItem'>,
	draft: TastingNoteDraft | null
): boolean {
	try {
		if (draft) storage.setItem(storageKey, JSON.stringify(draft));
		else storage.removeItem(storageKey);
		return true;
	} catch {
		return false;
	}
}
