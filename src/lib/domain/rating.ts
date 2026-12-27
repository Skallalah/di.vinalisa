import type { Scale } from './robe.ts';

/** Ce que veut dire chaque note : une appréciation, pas une mesure. */
export const ratingWords: Record<Scale, string> = { 1: 'Pas pour moi', 2: 'Moyen', 3: 'Agréable', 4: 'Très bon', 5: 'Coup de cœur' };
