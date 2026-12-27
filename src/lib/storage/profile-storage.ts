import { emptyProfile, type Profile } from '../domain/profile.ts';
import { isRecord } from './note-validation.ts';

const profileKey = 'divinalisa.profile.v1';

export function readProfile(storage: Pick<Storage, 'getItem'>): Profile {
	try {
		const value: unknown = JSON.parse(storage.getItem(profileKey) ?? 'null');
		if (!isRecord(value)) return emptyProfile;
		const text = (key: keyof Profile) => (typeof value[key] === 'string' ? value[key] : '');
		return { name: text('name'), username: text('username'), city: text('city'), photo: text('photo') };
	} catch {
		return emptyProfile;
	}
}

/** Vrai si le profil survivra à une fermeture de l'app. */
export function writeProfile(storage: Pick<Storage, 'setItem'>, profile: Profile): boolean {
	try {
		storage.setItem(profileKey, JSON.stringify(profile));
		return true;
	} catch {
		return false;
	}
}
