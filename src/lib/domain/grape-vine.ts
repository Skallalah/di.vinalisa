/** Les cépages dont on a l'illustration : une planche de l'Ampélographie, détourée. Voir docs/cepages.md. */
export const vineGrapes: ReadonlySet<string> = new Set<string>([
	'aligote', 'altesse', 'arbane', 'bourboulenc', 'cabernet-franc', 'cabernet-sauvignon', 'carignan', 'carmenere', 'cesar',
	'chardonnay', 'chasselas', 'chenin-blanc', 'cinsault', 'clairette', 'colombard', 'counoise', 'courbu', 'duras',
	'fer-servadou', 'folle-blanche', 'gamay', 'gewurztraminer', 'grenache', 'grenache-blanc', 'gringet', 'grolleau',
	'jacquere', 'len-de-l-el', 'macabeu', 'malbec', 'marsanne', 'mauzac', 'melon-de-bourgogne', 'merlot', 'meunier',
	'molette', 'mondeuse', 'mourvedre', 'muscadelle', 'muscat', 'muscat-a-petits-grains', 'negrette', 'nielluccio', 'persan',
	'petit-manseng', 'petit-verdot', 'pineau-d-aunis', 'pinot-blanc', 'pinot-gris', 'pinot-noir', 'piquepoul', 'poulsard',
	'riesling', 'romorantin', 'roussanne', 'sacy', 'sauvignon-blanc', 'savagnin', 'savagnin-rose', 'sciaccarello', 'semillon',
	'sylvaner', 'syrah', 'tannat', 'tempranillo', 'trebbiano-toscano', 'trousseau', 'ugni-blanc', 'viognier'
]);

export interface VineBunch {
	side: 'left' | 'right';
	/** En pixels depuis le haut du cep. */
	top: number;
}

/** Le premier rameau de droite part plus bas : les grappes se répondent au lieu de se faire face. */
const stagger = 62;

/** Range des grappes de hauteurs données de part et d'autre du cep, toujours du côté le moins chargé. */
export function climbVine(heights: readonly number[]): { bunches: VineBunch[]; height: number } {
	const ends = { left: 0, right: stagger };
	const bunches = heights.map((height): VineBunch => {
		const side = ends.left <= ends.right ? 'left' : 'right';
		const top = ends[side];
		ends[side] += height;
		return { side, top };
	});
	return { bunches, height: Math.max(ends.left, heights.length > 1 ? ends.right : 0) };
}
