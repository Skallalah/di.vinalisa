import { redirect } from '@sveltejs/kit';
import { link } from '#lib/paths.ts';

export const load = () => redirect(307, link('/actus'));
