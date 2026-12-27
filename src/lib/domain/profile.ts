import type { EveningResult } from './evening.ts';
import { formatDay } from './format.ts';
import { booklets } from './booklets.ts';
import type { Wine } from './wine.ts';

/** Ce que la personne dit d'elle. Tout est facultatif et reste sur son téléphone. */
export interface Profile {
	name: string;
	username: string;
	city: string;
	/** Photo en data URL, ou vide. */
	photo: string;
}
export const emptyProfile: Profile = { name: '', username: '', city: '', photo: '' };

export const cleanUsername = (text: string) =>
	text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.replace(/[^a-z0-9_]+/g, '.')
		.replace(/^\.+/, '')
		.slice(0, 20)
		.replace(/\.+$/, '');

export interface AttendedTasting {
	id: string;
	title: string;
	date: string;
	detail: string;
	wines: readonly Wine[];
	/** Le carnet qui la raconte. */
	href?: string;
}

const ordinal = (rank: number) => (rank === 1 ? '1er' : `${rank}e`);

/** Les dégustations où j'étais : les soirées vécues dans l'app, puis celles de la Gazette. */
export function findTastings(evenings: readonly EveningResult[]): AttendedTasting[] {
	return [
		...evenings.map(({ id, name, date, role, rank, points }) => ({
			id,
			title: name,
			date: formatDay(date),
			detail: role === 'host' ? 'Tu recevais' : `${ordinal(rank)}, ${points} points`,
			wines: []
		})),
		...booklets.map(({ number, date, guestCount, wines }) => ({
			id: `gazette-${number}`,
			title: `Dégustation n° ${number}`,
			date,
			detail: `${wines.length} vins, ${guestCount} convives`,
			wines: wines.map(({ wine }) => wine),
			href: `/ressources/gazette/${number}`
		}))
	];
}
