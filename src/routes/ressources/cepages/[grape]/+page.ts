import { error } from '@sveltejs/kit';
import { findGrape } from '#lib/domain/grapes.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const grape = findGrape(params.grape);
	if (!grape) error(404, 'Ce cépage n’est pas dans l’app');
	return { grape };
};
