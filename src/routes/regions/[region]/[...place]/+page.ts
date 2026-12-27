import { error } from '@sveltejs/kit';
import { findPlace } from '#lib/domain/atlas.ts';
import { findRegion, regionGuides } from '#lib/domain/region-guide.ts';
import { loadAtlas } from '#lib/map/atlas.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const name = findRegion(params.region);
	if (!name) error(404, 'Cette région n’existe pas');
	const atlas = await loadAtlas(name);
	const place = findPlace(atlas, params.place);
	if (!place) error(404, 'Ce lieu n’est pas sur la carte');
	return { name, guide: regionGuides[name], atlas, place };
};
