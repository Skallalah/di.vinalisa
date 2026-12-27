import { error } from '@sveltejs/kit';
import { findBooklet } from '#lib/domain/booklets.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const booklet = findBooklet(params.number);
	if (!booklet) error(404, 'Ce numéro n’existe pas');
	return { booklet };
};
