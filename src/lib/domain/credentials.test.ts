import { expect, it } from 'vitest';
import { checkPassword, findProblem, protectPassword } from './credentials.ts';

it('garde une empreinte du mot de passe, jamais le mot de passe', async () => {
	const kept = await protectPassword('grenache-2026');
	expect(JSON.stringify(kept)).not.toContain('grenache');
	expect(await checkPassword('grenache-2026', kept)).toBe(true);
	expect(await checkPassword('grenache-2025', kept)).toBe(false);
	expect((await protectPassword('grenache-2026')).hash).not.toBe(kept.hash);
});
it('dit ce qui manque avant de créer le compte', () => {
	expect(findProblem('', 'grenache-2026')).toBe('Choisis un nom d’utilisateur.');
	expect(findProblem('...', 'grenache-2026')).toBe('Choisis un nom d’utilisateur.');
	expect(findProblem('lea', 'court')).toBe('Il faut au moins 8 caractères dans ton mot de passe.');
	expect(findProblem('lea', 'grenache-2026')).toBeUndefined();
});
