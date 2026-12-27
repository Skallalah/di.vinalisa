import { activities, peopleAt, type Activity } from './activity.ts';
import { regionSlug } from './region-guide.ts';
import { findWine } from './tasted-wines.ts';
import type { Wine } from './wine.ts';

export interface Person {
	slug: string;
	name: string;
	/** Ses actus, et celles où on la croise, la plus récente d'abord. */
	activities: readonly Activity[];
	wines: readonly Wine[];
}

const winesIn = (activity: Activity) =>
	(activity.kind === 'evening' ? activity.wineIds : activity.wineId ? [activity.wineId] : []).flatMap((id) => findWine(id) ?? []);

export const personSlug = (name: string) => regionSlug(name).replace(/-$/, '');

/** Les personnes fictives du fil d'actus, par ordre alphabétique. */
export const people: readonly Person[] = [...new Set(activities.flatMap(peopleAt))]
	.sort((a, b) => a.localeCompare(b, 'fr'))
	.map((name) => {
		const own = activities.filter((activity) => peopleAt(activity).includes(name));
		return { slug: personSlug(name), name, activities: own, wines: [...new Set(own.flatMap(winesIn))] };
	});

export const findPerson = (slug: string) => people.find((person) => person.slug === slug);

/** Les amis de la démonstration, tant que la personne n'a rien choisi. */
export const firstFriends: readonly string[] = ['camille-r', 'jules-m', 'manon-l'];

const plain = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

/** Cherche au début de chaque mot du nom. */
export function searchPeople(text: string): readonly Person[] {
	const wanted = plain(text);
	return wanted ? people.filter(({ name }) => plain(name).split(' ').some((_, at, words) => words.slice(at).join(' ').startsWith(wanted))) : people;
}
