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
		{ name: 'Graves et Sauternais', appellations: ['Graves', 'Pessac-Léognan', 'Graves supérieures', 'Barsac', 'Cérons', 'Sauternes'] },
		{
			name: 'Libournais',
			appellations: [
				'Saint-Émilion', 'Saint-Émilion Grand Cru', 'Lussac-Saint-Émilion', 'Montagne-Saint-Émilion', 'Puisseguin-Saint-Émilion',
				'Saint-Georges-Saint-Émilion', 'Pomerol', 'Lalande-de-Pomerol', 'Fronsac', 'Canon-Fronsac',
				'Castillon Côtes de Bordeaux', 'Francs Côtes de Bordeaux'
			]
		},
		{ name: 'Blayais et Bourgeais', appellations: ['Blaye', 'Blaye Côtes de Bordeaux', 'Côtes de Blaye', 'Côtes de Bourg'] },
		{
			name: 'Entre-deux-Mers',
			appellations: [
				'Entre-deux-Mers', 'Cadillac', 'Cadillac Côtes de Bordeaux', 'Premières Côtes de Bordeaux', 'Loupiac', 'Sainte-Croix-du-Mont',
				'Côtes de Bordeaux Saint-Macaire', 'Graves de Vayres'
			]
		}
	],
	Bourgogne: [
		{ name: 'Chablis et Auxerrois', appellations: ['Chablis', 'Petit Chablis', 'Chablis Grand Cru', 'Irancy', 'Saint-Bris', 'Vézelay'] },
		{
			name: 'Côte de Nuits',
			appellations: [
				'Marsannay', 'Fixin', 'Gevrey-Chambertin', 'Morey-Saint-Denis', 'Chambolle-Musigny', 'Vougeot', 'Vosne-Romanée',
				'Nuits-Saint-Georges', 'Côte de Nuits-Villages', 'Chambertin', 'Chambertin-Clos de Bèze', 'Chapelle-Chambertin',
				'Charmes-Chambertin', 'Griotte-Chambertin', 'Latricières-Chambertin', 'Mazis-Chambertin', 'Mazoyères-Chambertin',
				'Ruchottes-Chambertin', 'Clos de la Roche', 'Clos Saint-Denis', 'Clos des Lambrays', 'Clos de Tart', 'Bonnes-Mares', 'Musigny',
				'Clos de Vougeot', 'Échezeaux', 'Grands-Échezeaux', 'Richebourg', 'Romanée-Conti', 'La Romanée', 'Romanée-Saint-Vivant',
				'La Tâche', 'La Grande Rue'
			]
		},
		{
			name: 'Côte de Beaune',
			appellations: [
				'Ladoix', 'Aloxe-Corton', 'Corton', 'Pernand-Vergelesses', 'Savigny-lès-Beaune', 'Beaune', 'Côte de Beaune', 'Pommard',
				'Volnay', 'Monthélie', 'Auxey-Duresses', 'Saint-Romain', 'Meursault', 'Puligny-Montrachet', 'Chassagne-Montrachet',
				'Saint-Aubin', 'Santenay', 'Maranges', 'Chorey-lès-Beaune', 'Blagny', 'Côte de Beaune-Villages', 'Corton-Charlemagne',
				'Charlemagne', 'Montrachet', 'Chevalier-Montrachet', 'Bâtard-Montrachet', 'Bienvenues-Bâtard-Montrachet',
				'Criots-Bâtard-Montrachet'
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
				'Muscat de Mireval', 'Muscat de Saint-Jean-de-Minervois', 'Pic-Saint-Loup', 'Picpoul de Pinet', 'Saint-Chinian', 'Terrasses du Larzac'
			]
		},
		{
			name: 'Roussillon',
			appellations: [
				'Banyuls', 'Banyuls Grand Cru', 'Collioure', 'Côtes du Roussillon', 'Côtes du Roussillon Villages', 'Maury',
				'Muscat de Rivesaltes', 'Rivesaltes', 'Grand Roussillon'
			]
		}
	],
	Loire: [
		{
			name: 'Pays nantais',
			appellations: [
				'Muscadet', 'Muscadet Sèvre-et-Maine', 'Muscadet Côtes de Grandlieu', 'Muscadet Coteaux de la Loire',
				'Gros-Plant du Pays nantais', 'Coteaux d’Ancenis', 'Fiefs vendéens'
			]
		},
		{
			name: 'Anjou et Saumur',
			appellations: [
				'Anjou', 'Anjou-Villages', 'Anjou Brissac', 'Anjou Coteaux de la Loire', 'Cabernet d’Anjou', 'Rosé d’Anjou', 'Bonnezeaux',
				'Coteaux de l’Aubance', 'Coteaux du Layon', 'Coteaux du Layon 1er Cru Chaume', 'Quarts de Chaume', 'Savennières',
				'Savennières Roche aux Moines', 'Coulée de Serrant', 'Saumur', 'Saumur-Champigny', 'Saumur Puy-Notre-Dame', 'Coteaux de Saumur'
			]
		},
		{
			name: 'Touraine',
			appellations: [
				'Touraine', 'Touraine Amboise', 'Touraine Azay-le-Rideau', 'Touraine Chenonceaux', 'Touraine Mesland', 'Touraine Noble Joué',
				'Touraine Oisly', 'Vouvray', 'Montlouis-sur-Loire', 'Chinon', 'Bourgueil', 'Saint-Nicolas-de-Bourgueil', 'Cheverny',
				'Cour-Cheverny', 'Jasnières', 'Coteaux du Loir', 'Coteaux du Vendômois', 'Valençay', 'Orléans', 'Orléans-Cléry'
			]
		},
		{
			name: 'Centre-Loire',
			appellations: ['Sancerre', 'Pouilly-Fumé', 'Pouilly-sur-Loire', 'Menetou-Salon', 'Quincy', 'Reuilly', 'Coteaux du Giennois', 'Châteaumeillant']
		},
		{ name: 'Haut-Poitou', appellations: ['Haut-Poitou'] },
		{ name: 'Auvergne', appellations: ['Saint-Pourçain', 'Côtes d’Auvergne', 'Côte roannaise', 'Côtes du Forez'] }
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
		{ name: 'Diois', appellations: ['Clairette de Die', 'Crémant de Die', 'Châtillon-en-Diois', 'Coteaux de Die'] },
		{
			name: 'Rhône méridional',
			appellations: [
				'Côtes-du-Rhône Villages', 'Châteauneuf-du-Pape', 'Gigondas', 'Vacqueyras', 'Beaumes-de-Venise', 'Muscat de Beaumes-de-Venise',
				'Rasteau', 'Cairanne', 'Vinsobres', 'Lirac', 'Tavel', 'Ventoux', 'Luberon', 'Grignan-les-Adhémar', 'Côtes du Vivarais',
				'Duché d’Uzès', 'Costières de Nîmes', 'Clairette de Bellegarde', 'Laudun'
			]
		}
	],
	Savoie: [{ name: 'Bugey', appellations: ['Bugey', 'Roussette du Bugey'] }],
	'Sud-Ouest': [
		{ name: 'Bergerac', appellations: ['Bergerac', 'Côtes de Bergerac', 'Pécharmant', 'Monbazillac', 'Montravel', 'Côtes de Montravel', 'Haut-Montravel', 'Rosette', 'Saussignac'] },
		{ name: 'Vallée de la Garonne', appellations: ['Côtes de Duras', 'Côtes du Marmandais', 'Buzet', 'Brulhois'] },
		{ name: 'Toulouse et Gaillac', appellations: ['Fronton', 'Gaillac', 'Gaillac Premières Côtes', 'Saint-Sardos'] },
		{ name: 'Cahors et Aveyron', appellations: ['Cahors', 'Coteaux du Quercy', 'Marcillac', 'Entraygues-Le Fel', 'Estaing', 'Côtes de Millau'] },
		{ name: 'Gascogne et Chalosse', appellations: ['Madiran', 'Pacherenc du Vic-Bilh', 'Saint-Mont', 'Tursan'] },
		{ name: 'Béarn et Pays basque', appellations: ['Béarn', 'Jurançon', 'Irouléguy'] }
	]
};
