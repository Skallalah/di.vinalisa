import { redirect } from '@sveltejs/kit';
import { blindNoteState, eveningState } from './evening.svelte.ts';
import { link } from '#lib/paths.ts';

export function requireEvening() {
	if (!eveningState.current) redirect(307, link('/soiree/rejoindre'));
}
/** Une soirée à la fois : on revient à celle qui est en cours. */
export function requireNoEvening() {
	if (eveningState.current) redirect(307, link('/soiree'));
}
/** On ne déguste que pendant une manche, avant d'avoir posé ses paris. */
export function requireBlindNote() {
	if (!blindNoteState.current) redirect(307, link('/soiree'));
}
