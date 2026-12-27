import { error } from '@sveltejs/kit';
import { computeRegionProgress, findGroup } from '#lib/domain/progress.ts';
import { findRegion } from '#lib/domain/region-guide.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const name = findRegion(params.region);
	if (!name || !findGroup(computeRegionProgress(name, []), params.area)) error(404, 'Cette sous-région n’existe pas');
	return { name, area: params.area };
};
