import type { EveningResult } from '../domain/evening.ts';
import { readResults, writeResults } from '../storage/evening-storage.ts';
import { browserStorage } from './browser-storage.ts';

const storage = browserStorage();
let results = $state.raw<readonly EveningResult[]>(readResults(storage));

/** Les soirées finies. */
export const eveningHistory = {
	get results() {
		return results;
	},
	add(result: EveningResult) {
		results = [result, ...results.filter(({ id }) => id !== result.id)];
		writeResults(storage, results);
	}
};
