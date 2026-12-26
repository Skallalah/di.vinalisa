import type { Grape } from './wine.ts';

const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

export const formatPrice = (price: number) => euros.format(price);

export const formatGrapes = (grapes: readonly Grape[]) =>
	grapes
		.map(({ name, percentage }) => (percentage ? `${name} ${percentage}\u00a0%` : name))
		.join(', ');
