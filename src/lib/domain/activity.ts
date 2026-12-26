/** Fil de démonstration : ces amis et leurs avis sont fictifs. */
export interface Activity {
	id: string;
	friend: string;
	action: string;
	date: string;
	wineId: string;
	comment: string;
	rating?: number;
}

export const activities: readonly Activity[] = [
	{ id: 'a1', friend: 'Camille R.', action: 'a goûté', date: '2026-12-21', wineId: 'cheverny', rating: 4, comment: 'Agrumes et belle fraîcheur.' },
	{ id: 'a2', friend: 'Manon L.', action: 'a dégusté en soirée', date: '2026-12-19', wineId: 'bandol', comment: 'Une soirée consacrée aux rouges du Sud.' },
	{ id: 'a3', friend: 'Manon L.', action: 'a goûté', date: '2026-12-17', wineId: 'arbois', rating: 4, comment: 'Pomme mûre et finale légèrement saline.' }
];
