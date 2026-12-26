import type { Finish } from '../domain/finish.ts';
import type { Palate } from '../domain/palate.ts';
import type { Robe, Scale } from '../domain/robe.ts';
import { addCustomAroma, removeCustomAroma, toggleAroma, updateRobe, type TastingNoteDraft } from '../domain/tasting-note.ts';

type Change = (update: (draft: TastingNoteDraft) => TastingNoteDraft) => void;

/** Les gestes d'une dégustation, les mêmes seul ou en soirée. `change` dit où la fiche est gardée. */
export const createNoteActions = (change: Change) => ({
	setRobe: (patch: Partial<Robe>) => change((draft) => updateRobe(draft, patch)),
	setPalate: (patch: Partial<Palate>) => change((draft) => ({ ...draft, palate: { ...draft.palate, ...patch } })),
	setFinish: (finish: Finish) => change((draft) => ({ ...draft, finish })),
	toggleAroma: (aroma: string) => change((draft) => toggleAroma(draft, aroma)),
	addCustomAroma: (text: string) => change((draft) => addCustomAroma(draft, text)),
	removeCustomAroma: (label: string) => change((draft) => removeCustomAroma(draft, label)),
	setRating: (rating: Scale) => change((draft) => ({ ...draft, rating }))
});

export type NoteEditor = { readonly current: TastingNoteDraft | null } & ReturnType<typeof createNoteActions>;
