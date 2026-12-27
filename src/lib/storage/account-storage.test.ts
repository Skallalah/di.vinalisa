import { expect, it } from 'vitest';
import { readAccount, readFriends, writeAccount, writeFriends } from './account-storage.ts';

const memory = () => {
	const kept = new Map<string, string>();
	return { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) };
};
const account = { username: 'lea', password: { salt: 'aa', hash: 'bb', rounds: 1 } };

it('relit le compte gardé, et ignore ce qui est abîmé', () => {
	const storage = memory();
	expect(readAccount(storage)).toBeUndefined();
	expect(writeAccount(storage, account)).toBe(true);
	expect(readAccount(storage)).toEqual(account);
	storage.setItem('divinalisa.account.v1', '{"username":3}');
	expect(readAccount(storage)).toBeUndefined();
});
it('relit mes amis ; sans rien de gardé, laisse l’app choisir', () => {
	const storage = memory();
	expect(readFriends(storage)).toBeUndefined();
	writeFriends(storage, ['hugo-t']);
	expect(readFriends(storage)).toEqual(['hugo-t']);
	storage.setItem('divinalisa.friends.v1', '[1]');
	expect(readFriends(storage)).toBeUndefined();
});
