import { computeBadges, gainedBadges, type Badge } from '../domain/badges.ts';
import { computeExperience, findFormat, type BottleFormat } from '../domain/experience.ts';
import { eveningHistory } from './evening-history.svelte.ts';
import { notebookState } from './notebook.svelte.ts';

export type Reward = { kind: 'badge'; badge: Badge } | { kind: 'format'; format: BottleFormat };

let pending = $state.raw<readonly Reward[]>([]);

const takeStock = () => {
	const { wines, notes } = notebookState;
	const evenings = eveningHistory.results;
	return { badges: computeBadges(wines, notes, evenings), format: findFormat(computeExperience(wines, notes, evenings)) };
};

/** Ce qui vient d'être débloqué et n'a pas encore été montré. */
export const rewardState = {
	get current(): Reward | undefined {
		return pending[0];
	},
	/** Exécute un changement du carnet et retient ce qu'il débloque. */
	watch<T>(change: () => T): T {
		const before = takeStock();
		const result = change();
		const after = takeStock();
		const badges = gainedBadges(before.badges, after.badges).map((badge): Reward => ({ kind: 'badge', badge }));
		const format: Reward[] =
			after.format.index > before.format.index ? [{ kind: 'format', format: after.format.current }] : [];
		pending = [...pending, ...badges, ...format];
		return result;
	},
	dismiss() {
		pending = pending.slice(1);
	}
};
