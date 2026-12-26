import type { Grape, Wine } from './wine.ts';

const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

export const formatPrice = (price: number) => euros.format(price);

export const formatGrapes = (grapes: readonly Grape[]) =>
	grapes
		.map(({ name, percentage }) => (percentage ? `${name} ${percentage}\u00a0%` : name))
		.join(', ');

/** « Domaine, millésime », avec ce que l'on sait. */
export const describeWine = ({ estate, vintage }: Pick<Wine, 'estate' | 'vintage'>) =>
	[estate, vintage].filter(Boolean).join(', ');

const longDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' });

export const formatDay = (date: string) => longDate.format(new Date(date));
