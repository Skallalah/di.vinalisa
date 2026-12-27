import type { RegionName } from './regions.ts';

/**
 * Les sous-régions, au sens géographique, avec leurs appellations. Ce qui n'y figure pas couvre toute
 * la région et se range dans les « Appellations régionales ». La Gazette, elle, classe parfois par rang
 * (régionale, communale) : ses pages gardent son classement.
 */
export const subRegions: Record<RegionName, readonly { name: string; appellations: readonly string[] }[]> = {
	Alsace: [],
	Bordelais: [
		{ name: 'Médoc', appellations: ['Médoc', 'Haut-Médoc', 'Listrac-Médoc', 'Margaux', 'Moulis-en-Médoc', 'Pauillac', 'Saint-Estèphe', 'Saint-Julien'] },
		{ name: 'Graves et Sauternais', appellations: ['Graves', 'Pessac-Léognan', 'Barsac', 'Sauternes'] },
		{
			name: 'Libournais',
			appellations: [
				'Saint-Émilion', 'Saint-Émilion Grand Cru', 'Lussac-Saint-Émilion', 'Montagne-Saint-Émilion', 'Puisseguin-Saint-Émilion',
				'Saint-Georges-Saint-Émilion', 'Pomerol', 'Lalande-de-Pomerol', 'Fronsac', 'Canon-Fronsac'
			]
		},
		{ name: 'Blayais et Bourgeais', appellations: ['Blaye', 'Côtes de Blaye', 'Côtes de Bourg'] },
		{ name: 'Entre-deux-Mers', appellations: ['Entre-deux-Mers', 'Loupiac', 'Sainte-Croix-du-Mont'] }
	],
	Bourgogne: [
		{ name: 'Chablis et Auxerrois', appellations: ['Chablis', 'Petit Chablis', 'Chablis Grand Cru', 'Irancy', 'Saint-Bris'] },
		{
			name: 'Côte de Nuits',
			appellations: [
				'Marsannay', 'Fixin', 'Gevrey-Chambertin', 'Morey-Saint-Denis', 'Chambolle-Musigny', 'Vougeot', 'Vosne-Romanée',
				'Nuits-Saint-Georges', 'Côte de Nuits-Villages'
			]
		},
		{
			name: 'Côte de Beaune',
			appellations: [
				'Ladoix', 'Aloxe-Corton', 'Corton', 'Pernand-Vergelesses', 'Savigny-lès-Beaune', 'Beaune', 'Côte de Beaune', 'Pommard',
				'Volnay', 'Monthélie', 'Auxey-Duresses', 'Saint-Romain', 'Meursault', 'Puligny-Montrachet', 'Chassagne-Montrachet',
				'Saint-Aubin', 'Santenay', 'Maranges'
			]
		},
		{ name: 'Côte chalonnaise', appellations: ['Bouzeron', 'Rully', 'Mercurey', 'Givry', 'Montagny'] },
		{ name: 'Mâconnais', appellations: ['Mâcon', 'Viré-Clessé', 'Pouilly-Fuissé', 'Pouilly-Loché', 'Pouilly-Vinzelles', 'Saint-Véran'] },
		{
			name: 'Beaujolais',
			appellations: [
				'Beaujolais', 'Beaujolais-Villages', 'Brouilly', 'Chénas', 'Chiroubles', 'Côte de Brouilly', 'Fleurie', 'Juliénas',
				'Morgon', 'Moulin-à-Vent', 'Régnié', 'Saint-Amour'
			]
		}
	],
	Champagne: [{ name: 'Côte des Bars', appellations: ['Rosé des Riceys'] }],
	Corse: [
		{ name: 'Haute-Corse', appellations: ['Patrimonio', 'Corse Calvi', 'Corse Coteaux du Cap Corse', 'Muscat du Cap Corse'] },
		{ name: 'Corse-du-Sud', appellations: ['Ajaccio', 'Corse Sartène', 'Corse Figari', 'Corse Porto-Vecchio'] }
	],
	Jura: [],
	'Languedoc-Roussillon': [
		{
			name: 'Languedoc',
			appellations: [
				'Languedoc', 'Cabardès', 'Clairette du Languedoc', 'Corbières', 'Corbières-Boutenac', 'Crémant de Limoux', 'Faugères',
				'Fitou', 'La Clape', 'Limoux', 'Malepère', 'Minervois', 'Minervois-La-Livinière', 'Muscat de Frontignan', 'Muscat de Lunel',
				'Muscat de Mireval', 'Pic-Saint-Loup', 'Picpoul de Pinet', 'Saint-Chinian', 'Terrasses du Larzac'
			]
		},
		{
			name: 'Roussillon',
			appellations: [
				'Banyuls', 'Banyuls Grand Cru', 'Collioure', 'Côtes du Roussillon', 'Côtes du Roussillon Villages', 'Maury',
				'Muscat de Rivesaltes', 'Rivesaltes'
			]
		}
	],
	Loire: [
		{ name: 'Pays nantais', appellations: ['Muscadet', 'Muscadet Sèvre-et-Maine', 'Gros-Plant du Pays nantais', 'Coteaux d’Ancenis', 'Fiefs vendéens'] },
		{
			name: 'Anjou et Saumur',
			appellations: [
				'Anjou', 'Anjou-Villages', 'Cabernet d’Anjou', 'Bonnezeaux', 'Coteaux de l’Aubance', 'Coteaux du Layon', 'Quarts de Chaume',
				'Savennières', 'Saumur', 'Saumur-Champigny'
			]
		},
		{
			name: 'Touraine',
			appellations: [
				'Touraine', 'Vouvray', 'Montlouis-sur-Loire', 'Chinon', 'Bourgueil', 'Saint-Nicolas-de-Bourgueil', 'Cheverny', 'Cour-Cheverny',
				'Jasnières', 'Coteaux du Loir', 'Coteaux du Vendômois', 'Valençay'
			]
		},
		{
			name: 'Centre-Loire',
			appellations: ['Sancerre', 'Pouilly-Fumé', 'Pouilly-sur-Loire', 'Menetou-Salon', 'Quincy', 'Reuilly', 'Coteaux du Giennois', 'Orléans']
		},
		{ name: 'Auvergne', appellations: ['Saint-Pourçain'] }
	],
	Provence: [
		{
			name: 'Bouches-du-Rhône',
			appellations: ['Coteaux d’Aix-en-Provence', 'Les Baux-de-Provence', 'Cassis', 'Palette', 'Côtes de Provence Sainte-Victoire']
		},
		{ name: 'Var', appellations: ['Bandol', 'Coteaux varois en Provence', 'Côtes de Provence Fréjus', 'Côtes de Provence La Londe'] },
		{ name: 'Alpes-Maritimes', appellations: ['Bellet'] },
		{ name: 'Alpes-de-Haute-Provence', appellations: ['Pierrevert'] }
	],
	Rhône: [
		{
			name: 'Rhône septentrional',
			appellations: ['Côte-Rôtie', 'Condrieu', 'Château-Grillet', 'Saint-Joseph', 'Hermitage', 'Crozes-Hermitage', 'Cornas', 'Saint-Péray']
		},
		{ name: 'Diois', appellations: ['Clairette de Die', 'Crémant de Die', 'Châtillon-en-Diois'] },
		{
			name: 'Rhône méridional',
			appellations: [
				'Côtes-du-Rhône Villages', 'Châteauneuf-du-Pape', 'Gigondas', 'Vacqueyras', 'Beaumes-de-Venise', 'Muscat de Beaumes-de-Venise',
				'Rasteau', 'Cairanne', 'Vinsobres', 'Lirac', 'Tavel', 'Ventoux', 'Luberon', 'Grignan-les-Adhémar', 'Côtes du Vivarais',
				'Duché d’Uzès', 'Costières de Nîmes'
			]
		}
	],
	Savoie: [{ name: 'Bugey', appellations: ['Bugey', 'Roussette du Bugey'] }],
	'Sud-Ouest': [
		{ name: 'Bergerac', appellations: ['Bergerac', 'Côtes de Bergerac', 'Pécharmant', 'Monbazillac', 'Montravel', 'Rosette', 'Saussignac'] },
		{ name: 'Vallée de la Garonne', appellations: ['Côtes de Duras', 'Côtes du Marmandais', 'Buzet', 'Brulhois'] },
		{ name: 'Toulouse et Gaillac', appellations: ['Fronton', 'Gaillac', 'Saint-Sardos'] },
		{ name: 'Cahors et Aveyron', appellations: ['Cahors', 'Marcillac'] },
		{ name: 'Gascogne et Chalosse', appellations: ['Madiran', 'Pacherenc du Vic-Bilh', 'Saint-Mont', 'Tursan'] },
		{ name: 'Béarn et Pays basque', appellations: ['Béarn', 'Jurançon', 'Irouléguy'] }
	]
};
