import type { TastingNote, TastingNoteDraft } from './tasting-note.ts';
import type { PriceRange, Wine } from './wine.ts';

/** Renvoie null tant que la note manque : c'est la seule réponse exigée. */
export function completeDraft(draft: TastingNoteDraft, savedAt: string): TastingNote | null {
	return draft.rating === null ? null : { ...draft, rating: draft.rating, savedAt };
}

export function noteToDraft({ savedAt: _, ...draft }: TastingNote): TastingNoteDraft {
	return draft;
}

export function parsePrice(text: string): number | undefined {
	const match = /^(\d{1,5}(?:[.,]\d{1,2})?)\s*€?$/.exec(text.trim());
	return match ? Number(match[1].replace(',', '.')) : undefined;
}

const priceRanges: readonly string[] = ['under-10', '10-to-50', 'over-50'] satisfies PriceRange[];
const isPriceRange = (text: string): text is PriceRange => priceRanges.includes(text);

/** La fourchette choisie, ou celle où tombe un ancien prix exact. */
export function readPriceRange(text: string): PriceRange | undefined {
	if (isPriceRange(text)) return text;
	const euros = parsePrice(text);
	if (euros === undefined) return undefined;
	return euros < 10 ? 'under-10' : euros <= 50 ? '10-to-50' : 'over-50';
}

export function parseVintage(text: string): number | undefined {
	const year = /^\d{4}$/.test(text.trim()) ? Number(text) : 0;
	return year >= 1900 && year <= 2100 ? year : undefined;
}

export const splitGrapes = (text: string) =>
	text
		.split(/[,;/]/)
		.map((name) => name.trim())
		.filter(Boolean);

/** La bouteille que raconte une fiche, pour la ranger dans la collection. */
export function noteToWine({ id, color, identity }: Pick<TastingNote, 'id' | 'color' | 'identity'>): Wine {
	const known = (text: string) => text.trim() || undefined;
	const appellation = known(identity.appellation);
	const estate = known(identity.estate);
	const wine: Wine = {
		id,
		title: appellation ?? estate ?? (color === 'red' ? 'Vin rouge' : 'Vin blanc'),
		type: color,
		grapes: splitGrapes(identity.grape).map((name, index) => ({ name, isDominant: index === 0 }))
	};
	const details: Partial<Wine> = {
		region: known(identity.region),
		appellation,
		estate,
		vintage: parseVintage(identity.vintage),
		priceEuros: parsePrice(identity.price),
		priceRange: isPriceRange(identity.price) ? identity.price : undefined,
		imagePath: known(identity.photo)
	};
	for (const [key, value] of Object.entries(details))
		if (value !== undefined) Object.assign(wine, { [key]: value });
	return wine;
}

/** Réunit les fiches connues ici et celles qu'un autre onglet a pu écrire. La version la plus récente l'emporte. */
export function mergeNotes(ours: readonly TastingNote[], theirs: readonly TastingNote[]): TastingNote[] {
	const notes = new Map<string, TastingNote>();
	for (const note of [...ours, ...theirs]) {
		const known = notes.get(note.id);
		if (!known || known.savedAt < note.savedAt) notes.set(note.id, note);
	}
	return [...notes.values()].sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}
