import { error, redirect } from '@sveltejs/kit';
import { findSheet, sections, sheetsOf } from '#lib/domain/library.ts';
import { link } from '#lib/paths.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	// L'ancienne fiche du caviste : ses liens partagés mènent à la carte des lieux.
	if (params.sheet === 'julhes-saint-martin') redirect(307, link('/ressources/nouveaux-lieux'));
	const sheet = findSheet(params.sheet);
	if (!sheet) error(404, 'Cette fiche n’existe pas');
	return { sheet, section: sections.find((section) => sheetsOf(section).includes(sheet))! };
};
