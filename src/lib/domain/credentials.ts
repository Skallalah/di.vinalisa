import { cleanUsername } from './profile.ts';

/** L'empreinte d'un mot de passe : elle permet de le vérifier, pas de le retrouver. */
export interface ProtectedPassword {
	salt: string;
	hash: string;
	rounds: number;
}
export interface Account {
	username: string;
	password: ProtectedPassword;
}

export const minPasswordLength = 8;
/** Assez de tours pour qu'un essai coûte cher, assez peu pour ne pas se sentir sur un téléphone. */
const rounds = 600_000;

const toHex = (bytes: Uint8Array) => [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
const fromHex = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], (pair) => parseInt(pair, 16));

async function digest(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<string> {
	const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
	return toHex(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256)));
}

export async function protectPassword(password: string): Promise<ProtectedPassword> {
	const salt = crypto.getRandomValues(new Uint8Array(16));
	return { salt: toHex(salt), hash: await digest(password, salt, rounds), rounds };
}

export const checkPassword = async (password: string, kept: ProtectedPassword) =>
	(await digest(password, fromHex(kept.salt), kept.rounds)) === kept.hash;

/** Ce qui empêche de créer le compte, dit à la personne. */
export function findProblem(username: string, password: string): string | undefined {
	if (!cleanUsername(username)) return 'Choisis un nom d’utilisateur.';
	if (password.length < minPasswordLength) return `Il faut au moins ${minPasswordLength} caractères dans ton mot de passe.`;
}
