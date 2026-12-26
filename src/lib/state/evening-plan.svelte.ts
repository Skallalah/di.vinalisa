import type { Wine } from '../domain/wine.ts';
import { readPlan, writePlan, type EveningDraft } from '../storage/evening-storage.ts';
import { browserStorage } from './browser-storage.ts';

const storage = browserStorage();
const today = () => new Date().toLocaleDateString('sv');
const blank = (): EveningDraft => ({ name: '', date: today(), wines: [] });
let current = $state.raw<EveningDraft>(readPlan(storage) ?? blank());
let isKept = $state(true);

function save(plan: EveningDraft) {
	current = plan;
	isKept = writePlan(storage, plan);
}

/** La soirée que je prépare. */
export const eveningPlanState = {
	get current() {
		return current;
	},
	get isKept() {
		return isKept;
	},
	set(patch: Partial<Omit<EveningDraft, 'wines'>>) {
		save({ ...current, ...patch });
	},
	/** Ajoute un vin, ou remplace celui du même identifiant. */
	putWine(wine: Wine) {
		const at = current.wines.findIndex(({ id }) => id === wine.id);
		save({ ...current, wines: at < 0 ? [...current.wines, wine] : current.wines.with(at, wine) });
	},
	removeWine(id: string) {
		save({ ...current, wines: current.wines.filter((wine) => wine.id !== id) });
	},
	/** Avance un vin d'une place dans l'ordre de service. */
	moveUp(id: string) {
		const at = current.wines.findIndex((wine) => wine.id === id);
		if (at < 1) return;
		save({ ...current, wines: current.wines.with(at, current.wines[at - 1]).with(at - 1, current.wines[at]) });
	},
	clear() {
		current = blank();
		writePlan(storage, null);
	}
};
