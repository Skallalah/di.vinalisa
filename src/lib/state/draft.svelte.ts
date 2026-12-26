import { createDraft, withoutPhoto, type TastingNoteDraft, type WineIdentity } from '../domain/tasting-note.ts';
import type { WineColor } from '../domain/wine.ts';
import { readDraft, writeDraft } from '../storage/draft-storage.ts';
import { browserStorage } from './browser-storage.ts';
import { createId } from './create-id.ts';
import { createNoteActions } from './note-editor.ts';

const storage = browserStorage();
let current = $state.raw<TastingNoteDraft | null>(readDraft(storage));

function save(draft: TastingNoteDraft | null) {
	current = draft;
	return writeDraft(storage, draft);
}

export const draftState = {
	get current() {
		return current;
	},
	...createNoteActions((update) => {
		if (current) save(update(current));
	}),
	start(color: WineColor) {
		save(createDraft(color, createId(), new Date().toISOString()));
	},
	setIdentity(patch: Partial<WineIdentity>) {
		if (current) save({ ...current, identity: { ...current.identity, ...patch } });
	},
	/** Rouvre une fiche rangée pour la modifier. */
	resume(draft: TastingNoteDraft) {
		save(draft);
	},
	/** Écrit la photo choisie et dit si le téléphone a pu la garder. */
	setPhoto(photo: string) {
		return current ? save({ ...current, identity: { ...current.identity, photo } }) : 'memory-only';
	},
	/** Libère la place de la photo du brouillon, juste avant de l'écrire dans la fiche. */
	yieldPhotoRoom() {
		if (current?.identity.photo) writeDraft(storage, withoutPhoto(current));
	},
	discard() {
		save(null);
	}
};
