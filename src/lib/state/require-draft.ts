import { redirect } from '@sveltejs/kit';
import { draftState } from './draft.svelte.ts';
import { link } from '#lib/paths.ts';

/** Une étape n'a de sens que s'il y a une fiche en cours. */
export function requireDraft() {
	if (!draftState.current) redirect(307, link('/deguster'));
}
