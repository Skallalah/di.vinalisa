import { redirect } from '@sveltejs/kit';
import { link, pathIn } from '#lib/paths.ts';
import { sessionState } from '#lib/state/session.svelte.ts';
import type { LayoutLoad } from './$types';

export const ssr = false;
export const prerender = false;

/** Le portail d'abord ; on retrouve ensuite la page demandée. */
export const load: LayoutLoad = ({ url }) => {
	const path = pathIn(url);
	if (sessionState.current || path.startsWith('/bienvenue')) return;
	redirect(307, link('/bienvenue') + (path === '/' ? '' : `?vers=${encodeURIComponent(path)}`));
};
