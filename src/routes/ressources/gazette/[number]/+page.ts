import { error } from '@sveltejs/kit';
import { findIssue } from '#lib/domain/gazette.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const issue = findIssue(params.number);
	if (!issue) error(404, 'Ce numéro n’existe pas');
	return { issue };
};
