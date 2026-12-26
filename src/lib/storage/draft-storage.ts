import { withoutPhoto, type TastingNoteDraft } from '../domain/tasting-note.ts';
import { restoreDraft } from './note-validation.ts';
import type { SaveOutcome } from './save-outcome.ts';

const storageKey = 'divinalisa.tasting-note-draft.v1';

export function readDraft(storage: Pick<Storage, 'getItem'>): TastingNoteDraft | null {
	try {
		return restoreDraft(JSON.parse(storage.getItem(storageKey) ?? 'null'));
	} catch {
		return null;
	}
}

/** Si la place manque, le brouillon est écrit sans sa photo ; si tout est refusé, la saisie continue en mémoire. */
export function writeDraft(storage: Pick<Storage, 'setItem' | 'removeItem'>, draft: TastingNoteDraft | null): SaveOutcome {
	try {
		if (draft) storage.setItem(storageKey, JSON.stringify(draft));
		else storage.removeItem(storageKey);
		return 'saved';
	} catch {
		if (!draft?.identity.photo) return 'memory-only';
		const outcome = writeDraft(storage, withoutPhoto(draft));
		return outcome === 'saved' ? 'saved-without-photo' : outcome;
	}
}
