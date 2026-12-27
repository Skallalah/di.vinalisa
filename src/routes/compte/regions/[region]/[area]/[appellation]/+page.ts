import { error } from '@sveltejs/kit';
import { computeRegionProgress, findAppellation, findGroup } from '#lib/domain/progress.ts';
import { findRegion } from '#lib/domain/region-guide.ts';
import { notebookState } from '#lib/state/notebook.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const name = findRegion(params.region);
	// Une appellation écrite à la main n'existe que dans le carnet.
	const group = name && findGroup(computeRegionProgress(name, notebookState.wines), params.area);
	if (!group || !findAppellation(group, params.appellation)) error(404, 'Cette appellation n’existe pas');
	return { name, area: params.area, appellation: params.appellation };
};
