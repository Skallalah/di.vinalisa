import { redirect } from '@sveltejs/kit';

/** Ancienne adresse du compte. */
export const load = () => redirect(307, '/compte');
