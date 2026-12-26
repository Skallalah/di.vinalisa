import { redirect } from '@sveltejs/kit';
import { draftState } from '#lib/state/draft.svelte.ts';

export function load() {
	if (!draftState.current) redirect(307, '/deguster');
}
