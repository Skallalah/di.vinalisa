import { error } from '@sveltejs/kit';
import { findMagazine } from '#lib/domain/magazines.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const magazine = findMagazine(params.number);
	if (!magazine) error(404, 'Ce numéro n’existe pas');
	return { magazine };
};
