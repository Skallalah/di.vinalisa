import type { Aroma } from '../domain/aromas.ts';
import type { WineColor, WineType } from '../domain/wine.ts';
import { colors } from './tokens.ts';

export interface WineMood {
	/** Fond, puis quatre taches de couleur, dans l'esprit du dégradé du logo. */
	palette: readonly [string, string, string, string, string];
	textColor: string;
	isDark: boolean;
}

export const wineMoods: Record<WineType, WineMood> = {
	sparkling: {
		palette: ['#F2EDE2', '#EBDDB4', '#E3C7B0', '#D6D5D1', '#FBF3DC'],
		textColor: colors.ink,
		isDark: false
	},
	red: {
		palette: [colors.wine, colors.terracotta, '#3A0A10', colors.brown, '#8E3436'],
		textColor: '#FFFFFF',
		isDark: true
	},
	white: {
		palette: [colors.linen, '#E3CF92', '#D3B7A3', '#C4C2BE', '#F3E9C8'],
		textColor: colors.ink,
		isDark: false
	}
};

/** On juge une robe sur fond clair, comme au-dessus d'une nappe blanche. */
export const robeMoods: Record<WineColor, WineMood> = {
	red: {
		palette: ['#F6F1EC', '#E9CDC6', '#EADDD0', '#DDD6D1', '#F3E1DB'],
		textColor: colors.ink,
		isDark: false
	},
	white: {
		palette: ['#F4F0EA', '#E6DBC0', '#DCCFC6', '#D3D2CF', '#F2ECDC'],
		textColor: colors.ink,
		isDark: false
	}
};

/** Les deux moitiés de l'écran de choix, un peu plus teintées pour se distinguer. */
export const choiceMoods: Record<WineColor, WineMood> = {
	red: { ...robeMoods.red, palette: ['#E4BFB7', '#D9A59C', '#EAD0C6', '#D8B3A6', '#F0DAD2'] },
	white: { ...robeMoods.white, palette: ['#F1E8CF', '#E8D59A', '#EFE4CC', '#E3D6B8', '#F7F0DC'] }
};

/** Chaque arôme choisi remplace une tache du fond, assez éclairci pour que le texte noir reste lisible. */
export function aromaPalette(base: WineMood, aromas: readonly Pick<Aroma, 'colorHex'>[]): readonly string[] {
	const [ground, ...spots] = base.palette;
	const tints = aromas.slice(-4).map(({ colorHex }) => `color-mix(in oklab, ${colorHex} 58%, #fbf7f2)`);
	// Peu d'arômes : leurs couleurs occupent quand même la moitié du fond.
	if (tints.length === 1) return [ground, tints[0], spots[1], tints[0], spots[3]];
	return [ground, ...spots.map((spot, index) => tints[index] ?? (tints.length ? tints[index % tints.length] : spot))];
}

/** Les soirées et les lieux : la lumière basse d'une salle. */
export const eveningMood: WineMood = {
	palette: ['#3B0F12', '#8B6858', '#651B1B', '#B66A63', '#22080A'],
	textColor: '#FFFFFF',
	isDark: true
};

/**
 * L'ambiance d'une rubrique des Ressources, gardée de son bandeau jusqu'à sa dernière fiche.
 * Définir et Déguster restent clairs : on y juge un vin dans un verre.
 */
export const sectionMoods: Record<string, WineMood> = {
	definir: robeMoods.white,
	deguster: robeMoods.red,
	decouvrir: wineMoods.red
};

/** Le type le plus présent parmi des vins donne son ambiance à la page qui les réunit. */
export function moodOfWines(wines: readonly { type: WineType }[], fallback: WineMood): WineMood {
	const counts = new Map<WineType, number>();
	for (const { type } of wines) counts.set(type, (counts.get(type) ?? 0) + 1);
	const [main] = [...counts].sort((a, b) => b[1] - a[1]);
	return main ? wineMoods[main[0]] : fallback;
}

/**
 * La même ambiance, en aplat. Un verre posé au milieu d'une page ne peut pas aligner ses taches
 * sur celles du fond : un fond uni, fondu sur les bords, ne laisse pas de couture.
 */
export function flatMood(mood: WineMood): WineMood {
	const [ground] = mood.palette;
	return { ...mood, palette: [ground, ground, ground, ground, ground] };
}
