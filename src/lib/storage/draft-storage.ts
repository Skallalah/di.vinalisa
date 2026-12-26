import { robeHues, type Robe } from '../domain/robe.ts';
import type { TastingNoteDraft } from '../domain/tasting-note.ts';

const storageKey = 'divinalisa.tasting-note-draft.v1';

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null;

const isScale = (value: unknown) =>
	Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 5;

function isDraft(value: unknown): value is TastingNoteDraft {
	if (!isRecord(value) || !isRecord(value.robe)) return false;
	if (typeof value.id !== 'string' || typeof value.startedAt !== 'string') return false;
	if (value.color !== 'red' && value.color !== 'white') return false;
	const { hue, intensity, clarity, viscosity } = value.robe as Partial<Robe>;
	return (
		robeHues[value.color].some((option) => option.id === hue) &&
		[intensity, clarity, viscosity].every(isScale)
	);
}

export function readDraft(storage: Pick<Storage, 'getItem'>): TastingNoteDraft | null {
	try {
		const content: unknown = JSON.parse(storage.getItem(storageKey) ?? 'null');
		return isDraft(content) ? content : null;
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
