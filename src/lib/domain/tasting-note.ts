import type { Robe, RobeHue } from './robe.ts';
import type { WineColor } from './wine.ts';

export interface TastingNoteDraft {
	id: string;
	color: WineColor;
	robe: Robe;
	startedAt: string;
}

const defaultHue: Record<WineColor, RobeHue> = { red: 'grenat', white: 'jaune-pale' };

export function createDraft(color: WineColor, id: string, startedAt: string): TastingNoteDraft {
	return {
		id,
		color,
		robe: { hue: defaultHue[color], intensity: 3, clarity: 4, viscosity: 3 },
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
