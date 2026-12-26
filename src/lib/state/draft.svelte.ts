import type { Robe } from '../domain/robe.ts';
import { createDraft, updateRobe, type TastingNoteDraft } from '../domain/tasting-note.ts';
import type { WineColor } from '../domain/wine.ts';
import { readDraft, writeDraft } from '../storage/draft-storage.ts';

/** `crypto.randomUUID` n'existe pas en HTTP, donc pas sur un téléphone relié au réseau local. */
function createId(): string {
	const random = crypto.getRandomValues(new Uint32Array(2));
	return `${Date.now().toString(36)}-${random[0].toString(36)}${random[1].toString(36)}`;
}

function browserStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
	try {
		return window.localStorage;
	} catch {
		return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
	}
}

const storage = browserStorage();
let current = $state.raw<TastingNoteDraft | null>(readDraft(storage));

function save(draft: TastingNoteDraft | null) {
	current = draft;
	writeDraft(storage, draft);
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
	discard() {
		save(null);
	}
};
