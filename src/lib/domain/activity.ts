/** Fil de démonstration : ces amis, ces soirées et ces lieux sont fictifs. */
export interface ActivityPhoto {
	path: string;
	description: string;
	/** Mention exigée par la licence de la photo. */
	credit?: string;
}

interface BaseActivity {
	id: string;
	friend: string;
	date: string;
	comment: string;
}

export interface BottleActivity extends BaseActivity {
	kind: 'bottle';
	wineId: string;
	rating: number;
}

export interface EveningActivity extends BaseActivity {
	kind: 'evening';
	title: string;
	photos: readonly ActivityPhoto[];
	/** Qui a organisé la dégustation : la personne de l'actu, ou quelqu'un chez qui elle était. */
	host: string;
	/** Les personnes identifiées, en plus de l'hôte. */
	guests: readonly string[];
	wineIds: readonly string[];
}

export interface PlaceActivity extends BaseActivity {
	kind: 'place';
	placeType: 'Bar à vins' | 'Cave à vins';
	name: string;
	city: string;
	photos: readonly ActivityPhoto[];
	rating: number;
	guests: readonly string[];
	/** Le vin goûté sur place. */
	wineId?: string;
}

export type Activity = BottleActivity | EveningActivity | PlaceActivity;

export const activities: readonly Activity[] = [
	{
		id: 'soiree-loire', kind: 'evening', friend: 'Manon L.', host: 'Manon L.', date: '2026-12-23',
		title: 'Autour de la Loire',
		comment: 'Trois blancs, un crémant, et personne d’accord sur le gagnant.',
		photos: [
			{ path: '/actus/soiree-5.jpg', description: 'Des bouteilles et des verres alignés sur une table en bois' },
			{ path: '/actus/soiree-2.jpg', description: 'Un vin rouge que l’on verse dans un verre' },
			{ path: '/actus/soiree-3.jpg', description: 'Une table dressée à la bougie' }
		],
		guests: ['Camille R.', 'Jules M.', 'Inès B.', 'Hugo T.'],
		wineIds: ['cheverny', 'blanc-bec', 'villargeau', 'paleine']
	},
	{
		id: 'camille-cheverny', kind: 'bottle', friend: 'Camille R.', date: '2026-12-21',
		wineId: 'cheverny', rating: 4, comment: 'Agrumes et belle fraîcheur.'
	},
	{
		id: 'bar-contre-etiquette', kind: 'place', friend: 'Jules M.', date: '2026-12-20',
		placeType: 'Bar à vins', name: 'La Contre-étiquette', city: 'Lyon', rating: 5,
		comment: 'On te sert à l’aveugle, tu paies moins cher si tu trouves la région.',
		photos: [
			{ path: '/actus/bar-3.jpg', description: 'Des bouteilles ouvertes alignées sur un comptoir' },
			{
				path: '/actus/bar-2.jpg', description: 'Deux verres de vin rouge devant les lumières du bar',
				credit: 'PattayaPatrol, CC BY-SA 2.0'
			}
		],
		guests: ['Inès B.'],
		wineId: 'gardien'
	},
	{
		id: 'hugo-bandol', kind: 'bottle', friend: 'Hugo T.', date: '2026-12-19',
		wineId: 'bandol', rating: 5, comment: 'Dense, solaire. À ouvrir deux heures avant.'
	},
	{
		id: 'manon-arbois', kind: 'bottle', friend: 'Manon L.', date: '2026-12-17',
		wineId: 'arbois', rating: 4, comment: 'Pomme mûre et finale légèrement saline.'
	},
	{
		id: 'cave-bouchon', kind: 'place', friend: 'Camille R.', date: '2026-12-14',
		placeType: 'Cave à vins', name: 'Le Grand Casier', city: 'Tours', rating: 4,
		comment: 'Demande la petite salle du fond, c’est là que sont les vieux millésimes.',
		photos: [
			{ path: '/actus/cave-2.jpg', description: 'Des bouteilles couchées dans des casiers en losange' },
			{
				path: '/actus/cave-1.jpg', description: 'Des étagères de bouteilles éclairées et une échelle',
				credit: 'nenadstojkovicart, CC BY 2.0'
			}
		],
		guests: []
	},
	{
		id: 'soiree-aveugle', kind: 'evening', friend: 'Hugo T.', host: 'Inès B.', date: '2026-12-12',
		title: 'Rouges à l’aveugle',
		comment: 'Le Petit Sauvage a piégé tout le monde.',
		photos: [
			{ path: '/actus/soiree-1.jpg', description: 'Une main tient un verre de vin blanc sur une table entre amis' },
			{ path: '/actus/soiree-6.jpg', description: 'Des bouchons de liège en vrac' },
			{ path: '/actus/soiree-4.jpg', description: 'Une planche de fromages et un verre de rouge' }
		],
		guests: ['Hugo T.', 'Manon L.'],
		wineIds: ['petit-sauvage', 'creisses', 'brunes']
	}
];

export const findActivity = (id: string) => activities.find((activity) => activity.id === id);

/** Tout le monde sur place, la personne qui reçoit en premier. */
export function peopleAt(activity: Activity): string[] {
	if (activity.kind === 'bottle') return [activity.friend];
	const first = activity.kind === 'evening' ? activity.host : activity.friend;
	return [...new Set([first, ...activity.guests])];
}

/** Ce qu'une personne a fait dans une actu, à lire après son nom. */
export function actionOf(activity: Activity, person = activity.friend): string {
	if (activity.kind === 'evening') return person === activity.host ? 'a organisé une dégustation' : 'a participé à une dégustation';
	return activity.kind === 'bottle' ? 'a goûté' : 'a visité';
}
