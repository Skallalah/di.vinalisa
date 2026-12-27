import type { Profile } from '../domain/profile.ts';
import { readProfile, writeProfile } from '../storage/profile-storage.ts';
import { browserStorage } from './browser-storage.ts';

const storage = browserStorage();
let profile = $state.raw<Profile>(readProfile(storage));

export const profileState = {
	get current() {
		return profile;
	},
	/** Vrai si le profil est gardé pour la prochaine fois. */
	save(next: Profile): boolean {
		profile = next;
		return writeProfile(storage, next);
	}
};
