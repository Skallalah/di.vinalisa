import type { Finish } from '../domain/finish.ts';
import type { Palate } from '../domain/palate.ts';
import type { Robe, Scale } from '../domain/robe.ts';
import {
	addCustomAroma, createDraft, removeCustomAroma, toggleAroma, updateRobe, withoutPhoto, type TastingNoteDraft, type WineIdentity
} from '../domain/tasting-note.ts';
import type { WineColor } from '../domain/wine.ts';
import { readDraft, writeDraft } from '../storage/draft-storage.ts';
import { browserStorage } from './browser-storage.ts';

/** `crypto.randomUUID` n'existe pas en HTTP, donc pas sur un téléphone relié au réseau local. */
function createId(): string {
	const random = crypto.getRandomValues(new Uint32Array(2));
	return `${Date.now().toString(36)}-${random[0].toString(36)}${random[1].toString(36)}`;
}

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
	start(color: WineColor) {
		save(createDraft(color, createId(), new Date().toISOString()));
	},
	setRobe(patch: Partial<Robe>) {
		if (current) save(updateRobe(current, patch));
	},
	setPalate(patch: Partial<Palate>) {
		if (current) save({ ...current, palate: { ...current.palate, ...patch } });
	},
	toggleAroma(aroma: string) {
		if (current) save(toggleAroma(current, aroma));
	},
	addCustomAroma(text: string) {
		if (current) save(addCustomAroma(current, text));
	},
	removeCustomAroma(label: string) {
		if (current) save(removeCustomAroma(current, label));
	},
	setFinish(finish: Finish) {
		if (current) save({ ...current, finish });
	},
	setIdentity(patch: Partial<WineIdentity>) {
		if (current) save({ ...current, identity: { ...current.identity, ...patch } });
	},
	setRating(rating: Scale) {
		if (current) save({ ...current, rating });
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
