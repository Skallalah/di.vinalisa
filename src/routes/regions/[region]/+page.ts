import { error } from '@sveltejs/kit';
import { findRegion, regionGuides } from '#lib/domain/region-guide.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const name = findRegion(params.region);
	const guide = name && regionGuides[name];
	if (!guide) error(404, 'Cette région n’a pas encore de fiche');
	return { name, guide };
};
