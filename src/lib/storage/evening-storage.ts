import type { Evening, EveningResult } from '../domain/evening.ts';
import type { Wine } from '../domain/wine.ts';
import { isRecord } from './note-validation.ts';

const eveningKey = 'divinalisa.evening.v1';
const resultsKey = 'divinalisa.evening-results.v1';
const planKey = 'divinalisa.evening-plan.v1';
const phases = ['lobby', 'tasting', 'revealed', 'finished'];

function read(storage: Pick<Storage, 'getItem'>, key: string): unknown {
	try {
		return JSON.parse(storage.getItem(key) ?? 'null');
	} catch {
		return null;
	}
}

export function readEvening(storage: Pick<Storage, 'getItem'>): Evening | null {
	const value = read(storage, eveningKey);
	if (!isRecord(value) || !phases.includes(String(value.phase))) return null;
	const { wines, answers, drafts, participants, expected, round } = value;
	const lists = [wines, answers, drafts];
	const isSound =
		[...lists, participants, expected].every(Array.isArray) &&
		isRecord(value.guess) &&
		lists.every((list) => (list as unknown[]).length === (wines as unknown[]).length) &&
		typeof round === 'number' && round in (wines as unknown[]);
	return isSound ? (value as unknown as Evening) : null;
}

/** Vrai si la soirée survivra à une fermeture de l'app. */
export function writeEvening(storage: Pick<Storage, 'setItem' | 'removeItem'>, evening: Evening | null): boolean {
	try {
		if (evening) storage.setItem(eveningKey, JSON.stringify(evening));
		else storage.removeItem(eveningKey);
		return true;
	} catch {
		return false;
	}
}

export function readResults(storage: Pick<Storage, 'getItem'>): EveningResult[] {
	const value = read(storage, resultsKey);
	if (!Array.isArray(value)) return [];
	return value.filter(
		(result): result is EveningResult =>
			isRecord(result) && typeof result.id === 'string' && typeof result.grapesFound === 'number'
	);
}

export function writeResults(storage: Pick<Storage, 'setItem'>, results: readonly EveningResult[]) {
	try {
		storage.setItem(resultsKey, JSON.stringify(results));
	} catch {
		// Stockage plein ou interdit : le bilan reste affiché, seul son souvenir est perdu.
	}
}

/** Une soirée que l'hôte prépare. */
export interface EveningDraft {
	name: string;
	/** Jour, au format AAAA-MM-JJ. */
	date: string;
	wines: readonly Wine[];
}

export function readPlan(storage: Pick<Storage, 'getItem'>): EveningDraft | null {
	const value = read(storage, planKey);
	const isSound =
		isRecord(value) && typeof value.name === 'string' && typeof value.date === 'string' && Array.isArray(value.wines);
	return isSound ? (value as unknown as EveningDraft) : null;
}

/** Vrai si la préparation survivra à une fermeture de l'app. */
export function writePlan(storage: Pick<Storage, 'setItem' | 'removeItem'>, plan: EveningDraft | null): boolean {
	try {
		if (plan) storage.setItem(planKey, JSON.stringify(plan));
		else storage.removeItem(planKey);
		return true;
	} catch {
		return false;
	}
}
