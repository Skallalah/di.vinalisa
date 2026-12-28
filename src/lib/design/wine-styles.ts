import type { BottleStyle } from '../domain/region-guide.ts';

/** La couleur et le nom d'un type de vin, sur les cartes et leurs listes. */
export const wineStyles: Record<BottleStyle, { name: string; color: string }> = {
	red: { name: 'Rouge', color: '#651B1B' },
	white: { name: 'Blanc', color: '#EFE3B4' },
	rose: { name: 'Rosé', color: '#E48F86' },
	sparkling: { name: 'Effervescent', color: '#FFFFFF' },
	sweet: { name: 'Doux', color: '#D9A441' }
};

/** Les couleurs de la charte, dans l'ordre de la carte « Trouver la Loire ». */
export const areaColors = ['#8F8F8F', '#651B1B', '#B66A63', '#8B6858', '#2E2E2E', '#C98F86'] as const;
/** Celles des AOC voisines : assez différentes pour lire chaque contour. */
export const appellationColors = ['#651B1B', '#B66A63', '#8B6858', '#8F8F8F', '#8E3B3B', '#C98F86', '#4A3A34'] as const;
