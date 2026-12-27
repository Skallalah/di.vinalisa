import { redirect } from '@sveltejs/kit';
import { link } from '#lib/paths.ts';

/** Ancienne adresse du compte. */
export const load = () => redirect(307, link('/compte'));
