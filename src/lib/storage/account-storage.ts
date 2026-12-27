import type { Account } from '../domain/credentials.ts';
import { isRecord } from './note-validation.ts';

const accountKey = 'divinalisa.account.v1';
const sessionKey = 'divinalisa.session.v1';
const friendsKey = 'divinalisa.friends.v1';

type Reader = Pick<Storage, 'getItem'>;
type Writer = Pick<Storage, 'setItem'>;

function read(storage: Reader, key: string): unknown {
	try {
		return JSON.parse(storage.getItem(key) ?? 'null');
	} catch {
		return undefined;
	}
}
/** Vrai si la valeur survivra à une fermeture de l'app. */
function write(storage: Writer, key: string, value: string): boolean {
	try {
		storage.setItem(key, value);
		return true;
	} catch {
		return false;
	}
}

export function readAccount(storage: Reader): Account | undefined {
	const value = read(storage, accountKey);
	if (!isRecord(value) || typeof value.username !== 'string' || !isRecord(value.password)) return undefined;
	const { salt, hash, rounds } = value.password;
	if (typeof salt !== 'string' || typeof hash !== 'string' || typeof rounds !== 'number') return undefined;
	return { username: value.username, password: { salt, hash, rounds } };
}
export const writeAccount = (storage: Writer, account: Account) => write(storage, accountKey, JSON.stringify(account));

/** `member` : connecté à son compte. `guest` : entré sans compte. Rien : devant le portail. */
export type Session = 'member' | 'guest';
export function readSession(storage: Reader): Session | undefined {
	try {
		const value = storage.getItem(sessionKey);
		return value === 'member' || value === 'guest' ? value : undefined;
	} catch {
		return undefined;
	}
}
export const writeSession = (storage: Writer, session: Session | undefined) => write(storage, sessionKey, session ?? '');

/** Les amis choisis, par leur adresse. Rien : la personne n'a encore rien choisi. */
export function readFriends(storage: Reader): string[] | undefined {
	const value = read(storage, friendsKey);
	return Array.isArray(value) && value.every((slug) => typeof slug === 'string') ? value : undefined;
}
export const writeFriends = (storage: Writer, slugs: readonly string[]) => write(storage, friendsKey, JSON.stringify(slugs));
