import { error } from '@sveltejs/kit';
import { findPerson } from '#lib/domain/friends.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const friend = findPerson(params.friend);
	if (!friend) error(404, 'Cette personne n’est pas dans tes amis');
	return { friend };
};
