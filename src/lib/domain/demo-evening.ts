import type { Participant } from './evening.ts';
import { findWine } from './tasted-wines.ts';

/** Personnes fictives, les mêmes que dans le fil d'actus. */
export const demoGuests: readonly Participant[] = [
	{ id: 'manon', name: 'Manon L.' },
	{ id: 'jules', name: 'Jules M.' },
	{ id: 'ines', name: 'Inès B.' },
	{ id: 'hugo', name: 'Hugo T.' }
];
export const demoHost = 'Camille R.';
export const demoCode = 'VIGNE';
export const demoName = 'Quatre coins de France';
export const demoWines = ['blanc-bec', 'arbois', 'creisses', 'bandol'].flatMap((id) => findWine(id) ?? []);

const letters = 'ABCDEFGHJKLMNPRSTUVXYZ';

/** Cinq lettres faciles à dicter, sans O ni I ni Q. */
export const createCode = (random: () => number) =>
	Array.from({ length: 5 }, () => letters[Math.floor(random() * letters.length)]).join('');
