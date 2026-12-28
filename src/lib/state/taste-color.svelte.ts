import type { WineColor } from '#lib/domain/wine.ts';

/** Rouge ou blanc, choisi sur une fiche de Déguster : les autres s'ouvrent sur la même couleur. */
export const tasteColor = $state<{ current: WineColor }>({ current: 'red' });
