export interface TastingStep {
	path: string;
	label: string;
}

const impressions = [
	{ path: 'robe', label: 'La robe' },
	{ path: 'bouche', label: 'La structure' },
	{ path: 'longueur', label: 'La longueur' },
	{ path: 'aromes', label: 'Les arômes' }
];
const under = (root: string, last: TastingStep): readonly TastingStep[] =>
	[...impressions, last].map(({ path, label }) => ({ path: `${root}/${path}`, label }));

export const tastingSteps = under('/deguster', { path: 'vin', label: 'Mon avis' });
/** À l'aveugle, on ne remplit pas l'étiquette : on la devine. */
export const eveningSteps = under('/soiree', { path: 'paris', label: 'Mes paris' });

export const stepsAt = (pathname: string) => (pathname.startsWith('/soiree') ? eveningSteps : tastingSteps);

/** Où reprendre : la dernière étape ouverte, si c'en est bien une ; sinon le début de la fiche, ou la table de la soirée. */
export function resumePath(root: '/deguster' | '/soiree', visited: string | null) {
	if (stepsAt(root).some(({ path }) => path === visited)) return visited!;
	return root === '/soiree' ? root : tastingSteps[0].path;
}
