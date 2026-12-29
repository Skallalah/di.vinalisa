import { resumePath, stepsAt } from '../domain/tasting-steps.ts';
import { browserStorage } from './browser-storage.ts';

type Root = '/deguster' | '/soiree';
const storage = browserStorage();
const keyOf = (root: Root) => `divinalisa.last-step${root.replace('/', '.')}.v1`;

function read(root: Root) {
	try {
		return storage.getItem(keyOf(root));
	} catch {
		return null;
	}
}
const visited = $state<Record<Root, string | null>>({ '/deguster': read('/deguster'), '/soiree': read('/soiree') });

/** La dernière étape ouverte de la fiche et de la soirée, pour y revenir directement. */
export const lastStepState = {
	resumeAt: (root: Root) => resumePath(root, visited[root]),
	visit(path: string) {
		const root = path.startsWith('/soiree') ? '/soiree' : '/deguster';
		// Revenu à la table de la soirée, c'est elle qu'on retrouvera.
		if (path !== '/soiree' && !stepsAt(path).some((step) => step.path === path)) return;
		visited[root] = path;
		try {
			storage.setItem(keyOf(root), path);
		} catch {
			// Sans stockage, on s'en souvient jusqu'au prochain chargement.
		}
	}
};
