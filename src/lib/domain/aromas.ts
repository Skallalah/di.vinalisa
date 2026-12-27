export interface Aroma {
	/** Aussi le nom de son dessin, dans `design/aroma-drawings.ts`. */
	id: string;
	label: string;
}

export interface AromaFamily {
	label: string;
	aromas: readonly Aroma[];
}

export const aromaFamilies: readonly AromaFamily[] = [
	{
		label: 'Fruits',
		aromas: [
			{ id: 'fruits-rouges', label: 'Fruits rouges' },
			{ id: 'fruits-noirs', label: 'Fruits noirs' },
			{ id: 'agrumes', label: 'Agrumes' },
			{ id: 'fruits-blancs', label: 'Fruits blancs' },
			{ id: 'fruits-secs', label: 'Fruits secs' }
		]
	},
	{
		label: 'Fleurs',
		aromas: [
			{ id: 'violette', label: 'Violette' },
			{ id: 'rose', label: 'Rose' },
			{ id: 'fleurs-blanches', label: 'Fleurs blanches' }
		]
	},
	{
		label: 'Minéraux',
		aromas: [
			{ id: 'pierre-a-fusil', label: 'Pierre à fusil' },
			{ id: 'silex', label: 'Silex' },
			{ id: 'salin', label: 'Salin' }
		]
	},
	{
		label: 'Autres',
		aromas: [
			{ id: 'boise', label: 'Boisé' },
			{ id: 'epices', label: 'Épices' },
			{ id: 'vanille', label: 'Vanille' },
			{ id: 'vegetal', label: 'Végétal' }
		]
	}
];

const aromasById = new Map(aromaFamilies.flatMap((family) => family.aromas).map((aroma) => [aroma.id, aroma]));

export const findAroma = (id: string) => aromasById.get(id);

export const findAromas = (ids: readonly string[]) => ids.flatMap((id) => findAroma(id) ?? []);
