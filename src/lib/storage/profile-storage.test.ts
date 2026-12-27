import { expect, it } from 'vitest';
import { emptyProfile } from '../domain/profile.ts';
import { readProfile, writeProfile } from './profile-storage.ts';

const memory = (content: string | null = null) => ({
	getItem: () => content,
	setItem: (_: string, value: string) => void (content = value)
});
it('relit le profil écrit', () => {
	const storage = memory();
	const profile = { ...emptyProfile, name: 'Léa', username: 'lea' };
	expect(writeProfile(storage, profile)).toBe(true);
	expect(readProfile(storage)).toEqual(profile);
});
it('un contenu abîmé donne un profil vide', () => {
	for (const content of ['{', 'null', '[]', '{"name":3}']) expect(readProfile(memory(content))).toEqual(emptyProfile);
});
it('signale un stockage plein', () => {
	expect(writeProfile({ setItem: () => { throw new Error('plein'); } }, emptyProfile)).toBe(false);
});
