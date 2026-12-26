import type { RegionName } from './regions.ts';

export interface CreditedPhoto {
	path: string;
	description: string;
	/** Affiché sur la photo : ces licences demandent de nommer l'auteur. Détail dans `docs/photos.md`. */
	credit: string;
}

/** Les vignobles en photo. Une région absente s'ouvre sur sa carte. */
export const regionPhotos: Partial<Record<RegionName, CreditedPhoto>> = {
	Alsace: { path: '/regions/alsace.jpg', description: 'Le village de Riquewihr au milieu des vignes', credit: 'Yzen2023, CC BY 4.0' },
	Bordelais: { path: '/regions/bordelais.jpg', description: 'Des vignes à Saint-Émilion', credit: 'Amanda Hinault, CC BY-SA 3.0' },
	Bourgogne: { path: '/regions/bourgogne.jpg', description: 'Le château de la Tour, au Clos de Vougeot', credit: 'Pierre André, CC BY-SA 4.0' },
	Champagne: { path: '/regions/champagne.jpg', description: 'Des vignes champenoises au-dessus d’une rivière', credit: 'Rob & Lisa Meehan, CC BY 2.0' },
	Jura: { path: '/regions/jura.jpg', description: 'Le vignoble de Château-Chalon', credit: 'Jean de l’Auxois, CC BY-SA 4.0' },
	'Languedoc-Roussillon': { path: '/regions/languedoc.jpg', description: 'Des vignes entre les collines de Roquebrun', credit: 'Christian Ferrer, CC BY-SA 4.0' },
	Loire: { path: '/regions/loire.jpg', description: 'Sancerre, au-dessus de ses vignes', credit: 'Cjp24, CC BY-SA 4.0' },
	Provence: { path: '/regions/provence.jpg', description: 'Des vignes de Bandol à contre-jour', credit: 'Bastien Sens-Méyé, CC BY-SA 4.0' },
	Rhône: { path: '/regions/rhone.jpg', description: 'Un coteau en terrasses du Rhône, sous la neige', credit: 'Frederick Wildman and Sons, Ltd, CC BY-SA 2.0' },
	'Sud-Ouest': { path: '/regions/sud-ouest.jpg', description: 'Les parcelles de la vallée, près de Cahors', credit: 'Didier Lapastoure, CC BY-SA 2.0' }
};

/** Les fiches des ressources qui s'ouvrent sur une photo. */
export const sheetPhotos: Readonly<Record<string, CreditedPhoto>> = {
	domaine: regionPhotos.Bourgogne!,
	'pinot-noir': {
		path: '/regions/raisin.jpg',
		description: 'Une grappe de pinot noir sur la vigne',
		credit: 'Ursula Brühl, Julius Kühn-Institut (JKI), CC BY-SA 4.0'
	}
};
