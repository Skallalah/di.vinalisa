import { error } from '@sveltejs/kit';
import { findSheet, sections, sheetsOf } from '#lib/domain/library.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const sheet = findSheet(params.sheet);
	if (!sheet) error(404, 'Cette fiche n’existe pas');
	return { sheet, section: sections.find((section) => sheetsOf(section).includes(sheet))! };
};
