import { checkPassword, protectPassword, type Account } from '../domain/credentials.ts';
import { cleanUsername } from '../domain/profile.ts';
import { readAccount, readSession, writeAccount, writeSession, type Session } from '../storage/account-storage.ts';
import { browserStorage } from './browser-storage.ts';
import { profileState } from './profile.svelte.ts';

/**
 * Le compte vit sur ce téléphone : l'app n'a pas encore de serveur. Le mot de passe garde l'entrée,
 * il ne chiffre pas le carnet.
 */
const storage = browserStorage();
let session = $state<Session | undefined>(readSession(storage));
let account = $state.raw<Account | undefined>(readAccount(storage));

function open(next: Session) {
	session = next;
	writeSession(storage, next);
}

export const sessionState = {
	get current() {
		return session;
	},
	get account() {
		return account;
	},
	/** Le navigateur ne protège un mot de passe que sur une adresse sûre (https). */
	get canProtect() {
		return !!globalThis.crypto?.subtle;
	},
	/** Vrai si le compte sera encore là la prochaine fois. */
	async create(username: string, password: string, photo: string): Promise<boolean> {
		account = { username: cleanUsername(username), password: await protectPassword(password) };
		const isKept = writeAccount(storage, account);
		const isProfileKept = profileState.save({ ...profileState.current, username: account.username, photo: photo || profileState.current.photo });
		open('member');
		return isKept && isProfileKept;
	},
	async signIn(username: string, password: string): Promise<boolean> {
		if (!account || cleanUsername(username) !== account.username || !(await checkPassword(password, account.password))) return false;
		open('member');
		return true;
	},
	enterAsGuest: () => open('guest'),
	signOut() {
		session = undefined;
		writeSession(storage, undefined);
	}
};
