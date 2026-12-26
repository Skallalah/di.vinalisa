import { createEvening, eveningNote, meId, summarizeEvening, updateDraft, type Evening, type EveningPlan } from '../domain/evening.ts';
import { readEvening, writeEvening } from '../storage/evening-storage.ts';
import { browserStorage } from './browser-storage.ts';
import { createId } from './create-id.ts';
import { eveningHistory } from './evening-history.svelte.ts';
import { createNoteActions, type NoteEditor } from './note-editor.ts';
import { notebookState } from './notebook.svelte.ts';
import { rewardState } from './rewards.svelte.ts';

const storage = browserStorage();
let current = $state.raw<Evening | null>(readEvening(storage));
let isKept = $state(true);
let seenReveal = '';
const revealKey = () => `${current?.id}/${current?.round}`;

/** La soirée en cours sur ce téléphone. */
export const eveningState = {
	get current() {
		return current;
	},
	/** Faux si le téléphone manque de place : la soirée serait perdue en fermant l'app. */
	get isKept() {
		return isKept;
	},
	/** La révélation se joue une fois : revenir sur l'écran montre directement la bouteille. */
	get hasSeenReveal() {
		return seenReveal === revealKey();
	},
	markRevealSeen() {
		seenReveal = revealKey();
	},
	start(plan: Omit<EveningPlan, 'id'>) {
		current = createEvening({ ...plan, id: createId() });
		isKept = writeEvening(storage, current);
	},
	/** Fait avancer la soirée. Un vin révélé rejoint le carnet, une soirée finie rejoint l'historique. */
	apply(change: (evening: Evening) => Evening) {
		if (!current) return;
		const before = current;
		const after = change(before);
		if (after === before) return;
		current = after;
		isKept = writeEvening(storage, after);
		if (after.phase === before.phase) return;
		rewardState.watch(() => {
			const note = after.phase === 'revealed' && eveningNote(after, after.round, new Date().toISOString());
			if (note) notebookState.add(note);
			if (after.phase === 'finished') eveningHistory.add(summarizeEvening(after));
		});
	},
	leave() {
		current = null;
		writeEvening(storage, null);
	}
};

/** Ma fiche du vin en cours, tant que mes paris ne sont pas posés. */
export const blindNoteState: NoteEditor = {
	get current() {
		if (current?.phase !== 'tasting' || current.role !== 'guest' || current.answers[current.round][meId]) return null;
		return current.drafts[current.round];
	},
	...createNoteActions((update) => eveningState.apply((evening) => updateDraft(evening, update)))
};
