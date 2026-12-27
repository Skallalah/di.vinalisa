import { firstFriends, people } from '../domain/friends.ts';
import { readFriends, writeFriends } from '../storage/account-storage.ts';
import { browserStorage } from './browser-storage.ts';

const storage = browserStorage();
let slugs = $state.raw<readonly string[]>(readFriends(storage) ?? firstFriends);

export const friendsState = {
	get current() {
		return people.filter(({ slug }) => slugs.includes(slug));
	},
	has: (slug: string) => slugs.includes(slug),
	toggle(slug: string) {
		slugs = slugs.includes(slug) ? slugs.filter((other) => other !== slug) : [...slugs, slug];
		writeFriends(storage, slugs);
	}
};
