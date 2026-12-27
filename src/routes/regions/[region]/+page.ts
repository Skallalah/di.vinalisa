import { error } from '@sveltejs/kit';
import { findRegion, regionGuides } from '#lib/domain/region-guide.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const name = findRegion(params.region);
	if (!name) error(404, 'Cette région n’existe pas');
	return { name, guide: regionGuides[name] };
};
