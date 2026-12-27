import { activities, type Activity } from './activity.ts';
import { regionSlug } from './region-guide.ts';
import { findWine } from './tasted-wines.ts';
import type { Wine } from './wine.ts';

export interface Friend {
	slug: string;
	name: string;
	/** Ses actus, et celles où il est invité, la plus récente d'abord. */
	activities: readonly Activity[];
	wines: readonly Wine[];
}

const guestsOf = (activity: Activity) => (activity.kind === 'bottle' ? [] : activity.guests);
const winesIn = (activity: Activity) =>
	(activity.kind === 'evening' ? activity.wineIds : activity.wineId ? [activity.wineId] : []).flatMap((id) => findWine(id) ?? []);

/** Les amis fictifs du fil d'actus, par ordre alphabétique. */
export const friends: readonly Friend[] = [...new Set(activities.flatMap((activity) => [activity.friend, ...guestsOf(activity)]))]
	.sort((a, b) => a.localeCompare(b, 'fr'))
	.map((name) => {
		const own = activities.filter((activity) => activity.friend === name || guestsOf(activity).includes(name));
		return { slug: regionSlug(name).replace(/-$/, ''), name, activities: own, wines: [...new Set(own.flatMap(winesIn))] };
	});

export const findFriend = (slug: string) => friends.find((friend) => friend.slug === slug);
