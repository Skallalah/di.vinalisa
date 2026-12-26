import { error } from '@sveltejs/kit';
import { findSheet, nextSheet, sections } from '#lib/domain/library.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const sheet = findSheet(params.sheet);
	if (!sheet) error(404, 'Cette fiche n’existe pas');
	const section = sections.find(({ sheets }) => sheets.includes(sheet))!;
	return { sheet, section, next: nextSheet(sheet.slug) };
};
