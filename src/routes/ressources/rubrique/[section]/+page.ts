import { error } from '@sveltejs/kit';
import { findSection } from '#lib/domain/library.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const section = findSection(params.section);
	if (!section) error(404, 'Cette rubrique n’existe pas');
	return { section };
};
