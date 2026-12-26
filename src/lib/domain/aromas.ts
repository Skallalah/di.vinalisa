export interface Aroma {
	id: string;
	label: string;
	/** La couleur que l'arôme évoque, versée dans le fond de l'écran. */
	colorHex: string;
}

export interface AromaFamily {
	label: string;
	aromas: readonly Aroma[];
}

export const aromaFamilies: readonly AromaFamily[] = [
	{
		label: 'Fruits',
		aromas: [
			{ id: 'fruits-rouges', label: 'Fruits rouges', colorHex: '#C8283C' },
			{ id: 'fruits-noirs', label: 'Fruits noirs', colorHex: '#3D1A3F' },
			{ id: 'agrumes', label: 'Agrumes', colorHex: '#F0B429' },
			{ id: 'fruits-blancs', label: 'Fruits blancs', colorHex: '#DDE09A' },
			{ id: 'fruits-secs', label: 'Fruits secs', colorHex: '#A8703C' }
		]
	},
	{
		label: 'Fleurs',
		aromas: [
			{ id: 'violette', label: 'Violette', colorHex: '#7A5BB5' },
			{ id: 'rose', label: 'Rose', colorHex: '#E58AA0' },
			{ id: 'fleurs-blanches', label: 'Fleurs blanches', colorHex: '#F3EBD6' }
		]
	},
	{
		label: 'Minéraux',
		aromas: [
			{ id: 'pierre-a-fusil', label: 'Pierre à fusil', colorHex: '#6F7478' },
			{ id: 'silex', label: 'Silex', colorHex: '#A9B0B3' },
			{ id: 'salin', label: 'Salin', colorHex: '#9CC4CE' }
		]
	},
	{
		label: 'Autres',
		aromas: [
			{ id: 'boise', label: 'Boisé', colorHex: '#6E4528' },
			{ id: 'epices', label: 'Épices', colorHex: '#C2561E' },
			{ id: 'vanille', label: 'Vanille', colorHex: '#E9CF8F' },
			{ id: 'vegetal', label: 'Végétal', colorHex: '#6C8F45' }
		]
	}
];

const aromasById = new Map(aromaFamilies.flatMap((family) => family.aromas).map((aroma) => [aroma.id, aroma]));

export const findAroma = (id: string) => aromasById.get(id);

export const findAromas = (ids: readonly string[]) => ids.flatMap((id) => findAroma(id) ?? []);
