import { allAromas } from './aromas.ts';
import { finishFromLength, type Finish } from './finish.ts';
import { neutralPalate, type Palate } from './palate.ts';
import type { Robe, RobeHue, Scale } from './robe.ts';
import type { WineColor } from './wine.ts';

/** Ce que l'on sait du vin, tel que saisi. Tout est facultatif. */
export interface WineIdentity {
	region: string;
	appellation: string;
	estate: string;
	grape: string;
	vintage: string;
	/** Une fourchette (`PriceRange`), ou le prix exact des premières fiches. */
	price: string;
	/** Photo en data URL, ou vide. */
	photo: string;
	comment: string;
}

export interface TastingNoteDraft {
	id: string;
	color: WineColor;
	robe: Robe;
	palate: Palate;
	/** L'intensité en bouche, seconde après seconde. */
	finish: Finish;
	aromas: string[];
	/** Les arômes écrits à la main. */
	customAromas: string[];
	identity: WineIdentity;
	rating: Scale | null;
	startedAt: string;
}

/** Une fiche rangée dans le carnet. */
export interface TastingNote extends TastingNoteDraft {
	rating: Scale;
	savedAt: string;
}

const defaultHue: Record<WineColor, RobeHue> = { red: 'grenat', white: 'jaune-pale' };

export const emptyIdentity: WineIdentity = {
	region: '', appellation: '', estate: '', grape: '', vintage: '', price: '', photo: '', comment: ''
};

export function createDraft(color: WineColor, id: string, startedAt: string): TastingNoteDraft {
	return {
		id,
		color,
		robe: { hue: defaultHue[color], intensity: 3, clarity: 4, viscosity: 3 },
		palate: { ...neutralPalate },
		finish: finishFromLength(3),
		aromas: [],
		customAromas: [],
		identity: { ...emptyIdentity },
		rating: null,
		startedAt
	};
}

export function changeColor(draft: TastingNoteDraft, color: WineColor): TastingNoteDraft {
	if (draft.color === color) return draft;
	return { ...draft, color, robe: { ...draft.robe, hue: defaultHue[color] } };
}

export function updateRobe(draft: TastingNoteDraft, patch: Partial<Robe>): TastingNoteDraft {
	return { ...draft, robe: { ...draft.robe, ...patch } };
}

export function toggleAroma(draft: TastingNoteDraft, aroma: string): TastingNoteDraft {
	const isChosen = draft.aromas.includes(aroma);
	return { ...draft, aromas: isChosen ? draft.aromas.filter((id) => id !== aroma) : [...draft.aromas, aroma] };
}

export const withoutPhoto = <T extends TastingNoteDraft>(note: T): T => ({ ...note, identity: { ...note.identity, photo: '' } });

/** Ajoute un arôme écrit à la main. S'il est déjà proposé, c'est la proposition qui est choisie. */
export function addCustomAroma(draft: TastingNoteDraft, text: string): TastingNoteDraft {
	const word = text.trim().replace(/\s+/g, ' ').slice(0, 24);
	if (!word) return draft;
	const label = word.charAt(0).toUpperCase() + word.slice(1);
	const isSame = (other: string) => other.localeCompare(label, 'fr', { sensitivity: 'base' }) === 0;
	const proposed = allAromas.find((aroma) => isSame(aroma.label));
	if (proposed) return draft.aromas.includes(proposed.id) ? draft : toggleAroma(draft, proposed.id);
	return draft.customAromas.some(isSame) ? draft : { ...draft, customAromas: [...draft.customAromas, label] };
}

export const removeCustomAroma = (draft: TastingNoteDraft, label: string): TastingNoteDraft => ({
	...draft,
	customAromas: draft.customAromas.filter((aroma) => aroma !== label)
});
