import type { WineColor } from '../domain/wine.ts';
import { colors } from './tokens.ts';

export interface WineMood {
	/** Fond, puis quatre taches de couleur : ce que le verre voit derrière lui. */
	palette: readonly [string, string, string, string, string];
	textColor: string;
	isDark: boolean;
}

/** Les fiches des Ressources : on juge une robe sur fond clair, comme au-dessus d'une nappe blanche. */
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

/** Le verre posé sur la page : un fond uni, pour que la toile se fonde dans le papier. */
export const paperMood: WineMood = {
	palette: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF'],
	textColor: colors.ink,
	isDark: false
};
/** Sans la lueur chaude des fonds sombres : un noir franc, seul le verre accroche la lumière. */
export const blackMood: WineMood = {
	palette: ['#000000', '#000000', '#000000', '#000000', '#000000'],
	textColor: '#FFFFFF',
	isDark: false
};
