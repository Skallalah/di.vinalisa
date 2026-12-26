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
