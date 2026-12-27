import type { Grape, PriceRange, Wine, WineType } from './wine.ts';

const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

export const formatPrice = (price: number) => euros.format(price);

export const priceRangeNames: Record<PriceRange, string> = {
	'under-10': 'Moins de 10\u00a0€', '10-to-50': '10 à 50\u00a0€', 'over-50': 'Plus de 50\u00a0€'
};

export const formatGrapes = (grapes: readonly Grape[]) =>
	grapes
		.map(({ name, percentage }) => (percentage ? `${name} ${percentage}\u00a0%` : name))
		.join(', ');

/** « Domaine, millésime », avec ce que l'on sait. */
export const describeWine = ({ estate, vintage }: Pick<Wine, 'estate' | 'vintage'>) =>
	[estate, vintage].filter(Boolean).join(', ');

const longDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' });

export const formatDay = (date: string) => longDate.format(new Date(date));

const typeNames: readonly [WineType, string][] = [['red', 'rouge'], ['white', 'blanc'], ['sparkling', 'effervescent']];
const list = new Intl.ListFormat('fr-FR', { type: 'conjunction' });

/** « 2 rouges et 1 blanc » */
export const describeStats = (stats: Record<WineType, number>) =>
	list.format(
		typeNames.filter(([type]) => stats[type]).map(([type, name]) => `${stats[type]} ${name}${stats[type] > 1 ? 's' : ''}`)
	);

/** « avec Camille R. et 3 autres » */
export function describeGuests(names: readonly string[]) {
	// Espace insécable : « Camille R. » ne se coupe pas en deux.
	const [first, ...others] = names.map((name) => name.replaceAll(' ', '\u00a0'));
	if (!first) return '';
	if (!others.length) return `avec ${first}`;
	return others.length === 1 ? `avec ${first} et ${others[0]}` : `avec ${first} et ${others.length} autres`;
}

/** Espaces insécables du français : ni « : » ni « » » ne commencent une ligne. */
export const typeset = (text: string) =>
	text
		.replace(/ (?=[:;?!»%])/g, '\u00a0')
		.replace(/« /g, '«\u00a0')
		.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0');

/** Les mots en gras des infographies, écrits **ainsi**. */
export const emphasize = (text: string) =>
	text.split('**').flatMap((part, index) => (part ? [{ text: part, isStrong: index % 2 === 1 }] : []));
