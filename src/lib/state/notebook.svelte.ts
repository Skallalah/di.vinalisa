import { completeDraft, mergeNotes, noteToWine } from '../domain/notebook.ts';
import { tastedWines } from '../domain/tasted-wines.ts';
import type { TastingNote, TastingNoteDraft } from '../domain/tasting-note.ts';
import type { Wine } from '../domain/wine.ts';
import { readNotebook, writeNotebook } from '../storage/notebook-storage.ts';
import type { SaveOutcome } from '../storage/save-outcome.ts';
import { browserStorage } from './browser-storage.ts';

const storage = browserStorage();
let notes = $state.raw<readonly TastingNote[]>(readNotebook(storage));
const wines = $derived<readonly Wine[]>([...notes.map(noteToWine), ...tastedWines]);

export const notebookState = {
	/** Mes fiches, la plus récente d'abord. */
	get notes() {
		return notes;
	},
	/** Toute la collection : mes fiches, puis les vins des dégustations Di.Vinalisa. */
	get wines() {
		return wines;
	},
	findNote: (id: string) => notes.find((note) => note.id === id),
	findWine: (id: string) => wines.find((wine) => wine.id === id),
	/** Range la fiche, ou remplace celle du même identifiant. Null si la note manque. */
	save(draft: TastingNoteDraft): SaveOutcome | null {
		const note = completeDraft(draft, new Date().toISOString());
		return note && notebookState.add(note);
	},
	add(note: TastingNote): SaveOutcome {
		const others = mergeNotes(notes, readNotebook(storage)).filter(({ id }) => id !== note.id);
		const result = writeNotebook(storage, [note, ...others]);
		notes = result.notes;
		return result.outcome;
	}
};
