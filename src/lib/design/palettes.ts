import type { WineColor } from '../domain/wine.ts';
import { colors } from './tokens.ts';

export interface WineMood {
	/** Fond, puis quatre taches de couleur, dans l'esprit du dégradé du logo. */
	palette: readonly [string, string, string, string, string];
	textColor: string;
}

export const wineMoods: Record<WineColor, WineMood> = {
	red: {
		palette: [colors.wine, colors.terracotta, '#3A0A10', colors.brown, '#8E3436'],
		textColor: '#FFFFFF'
	},
	white: {
		palette: [colors.linen, '#E3CF92', '#D3B7A3', '#C4C2BE', '#F3E9C8'],
		textColor: colors.ink
	}
};
