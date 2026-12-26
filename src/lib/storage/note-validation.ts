import { findAroma } from '../domain/aromas.ts';
import { finishFromLength, isFinish } from '../domain/finish.ts';
import { neutralPalate, type Palate } from '../domain/palate.ts';
import { robeHues, type Robe, type Scale } from '../domain/robe.ts';
import { emptyIdentity, type TastingNoteDraft, type WineIdentity } from '../domain/tasting-note.ts';

export const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null;

export const isScale = (value: unknown): value is Scale =>
	Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 5;

/** Garde, champ par champ, les valeurs valables et complète le reste par défaut. */
function mergeKnown<T extends object>(defaults: T, value: unknown, isValid: (field: unknown) => boolean): T {
	const result = { ...defaults };
	if (isRecord(value))
		for (const key of Object.keys(defaults)) if (isValid(value[key])) Object.assign(result, { [key]: value[key] });
	return result;
}

/**
 * Relit une fiche en cours. La robe doit être intacte ; ce qui a été ajouté depuis
 * (bouche, arômes, identité, note) est complété, pour ne pas perdre un ancien brouillon.
 */
export function restoreDraft(value: unknown): TastingNoteDraft | null {
	if (!isRecord(value) || !isRecord(value.robe)) return null;
	const { id, startedAt, color, rating } = value;
	if (typeof id !== 'string' || typeof startedAt !== 'string') return null;
	if (color !== 'red' && color !== 'white') return null;
	const { hue, intensity, clarity, viscosity } = value.robe as Partial<Robe>;
	if (!robeHues[color].some((option) => option.id === hue)) return null;
	if (![intensity, clarity, viscosity].every(isScale)) return null;
	const aromas = Array.isArray(value.aromas) ? value.aromas : [];
	const customAromas = Array.isArray(value.customAromas) ? value.customAromas : [];
	// La longueur était d'abord une note de 1 à 5, rangée avec la bouche.
	const oldLength = isRecord(value.palate) && isScale(value.palate.length) ? value.palate.length : 3;
	return {
		id,
		startedAt,
		color,
		robe: { hue, intensity, clarity, viscosity } as Robe,
		palate: mergeKnown<Palate>(neutralPalate, value.palate, isScale),
		finish: isFinish(value.finish) ? value.finish : finishFromLength(oldLength),
		customAromas: customAromas.filter((aroma) => typeof aroma === 'string' && aroma),
		aromas: aromas.filter((aroma) => typeof aroma === 'string' && findAroma(aroma)),
		identity: mergeKnown<WineIdentity>(emptyIdentity, value.identity, (field) => typeof field === 'string'),
		rating: isScale(rating) ? rating : null
	};
}
