import { colors } from './tokens.ts';

/**
 * « Six catégories, six couleurs » : la charte donne un sens à chaque couleur. Un fond dit où l'on est,
 * jamais quel vin on regarde. La couleur du vin ne se voit que dans le vin : verre, bouteille, part de cépage.
 *
 * Chaque onglet a aussi la sienne : bordeaux pour les actus, beige pour les régions, brun pour la collection,
 * noir pour les ressources.
 *
 * - learn : Apprendre, notions et théorie. Définitions, vignoble.
 * - lesson : une fiche d'Apprendre. Le beige des infographies, seul fond de la page.
 * - regions : la carte et les pages des régions. Le beige de la charte, sous un bandeau noir.
 * - taste : Déguster, mets et vins. Robes, arômes, cépages, mon palais.
 * - tasting : Noter un vin. Le dégradé du logo, éclairci : sur du bordeaux, on juge mal la couleur d'un vin.
 * - drink : Boire, reco et découvertes. Ma collection, les bouteilles, où acheter.
 * - share : Partager, dégustations et événements. Une actu ouverte.
 * - feed : la liste des actus. Un bandeau bordeaux, puis des beiges : les bouteilles et les photos y ressortent.
 * - quiz : Quiz, culture et histoire.
 * - curiosity : Fun Facts, anecdotes et infos insolites.
 * - account : hors des six catégories. Ma page est neutre : du papier, et le bordeaux de la marque en touches.
 * - gazette : l'autre support de la charte. La Gazette, et les soirées qu'elle raconte.
 */
export type Universe = 'learn' | 'lesson' | 'regions' | 'taste' | 'tasting' | 'drink' | 'share' | 'feed' | 'quiz' | 'curiosity' | 'account' | 'gazette';

export interface Mood {
	/** La couleur de la charte, puis quatre nuances d'elle-même : le dégradé vit sans changer de couleur. */
	palette: readonly [string, string, string, string, string];
	textColor: string;
	accent: string;
	/** Le texte posé sur l'accent. */
	onAccent: string;
	isDark: boolean;
}

const onLight = { textColor: colors.ink, accent: colors.wine, onAccent: '#FFFFFF', isDark: false };
const onDark = { textColor: '#FFFFFF', accent: '#FFFFFF', onAccent: colors.wine, isDark: true };

export const universes: Record<Universe, Mood> = {
	learn: { ...onLight, palette: [colors.paper, '#FFFFFF', '#F0EDE8', '#FFFFFF', '#F2EFEB'] },
	lesson: { ...onLight, palette: [colors.linen, '#F3EEE8', '#E8E0D7', '#EAE3DB', '#F2EDE6'] },
	regions: { ...onLight, palette: [colors.linen, '#F7F3EE', '#E2D9CF', '#E5DDD4', '#F5F0EA'] },
	account: { ...onLight, palette: [colors.paper, '#FFFFFF', '#F3F1ED', '#FFFFFF', '#F5F3F0'] },
	share: { ...onDark, palette: [colors.wine, '#7F2828', '#4B1010', '#742323', '#531414'] },
	feed: { ...onLight, palette: [colors.linen, '#F7F3EE', '#E2D9CF', '#E5DDD4', '#F5F0EA'] },
	quiz: { ...onLight, palette: [colors.grey, '#B8B8B8', '#9F9F9F', '#B2B2B2', '#A0A0A0'] },
	taste: { ...onDark, palette: [colors.wine, '#7F2828', '#4B1010', '#742323', '#531414'] },
	// Dans l'ordre du logo : la terre cuite, le brun, le gris, puis la terre cuite encore.
	tasting: { ...onLight, palette: ['#F5EAE3', '#E3B5AC', '#DCC7B8', '#D9D3CF', '#EBCBC2'] },
	drink: { ...onDark, palette: [colors.brown, '#916E5E', '#755444', '#7E5C4C', '#8F6C5C'] },
	// Le blanc de la charte n'y est lisible qu'en grand (titres) : le texte courant est noir.
	curiosity: { ...onDark, textColor: colors.ink, palette: [colors.terracotta, '#BB7069', '#B0645D', '#B3675F', '#BD736C'] },
	gazette: { ...onDark, palette: [colors.ink, '#1D1D1D', '#0C0C0C', '#161616', '#101010'], onAccent: colors.ink }
};

/**
 * Le même univers, en aplat. Un verre posé au milieu d'une page ne peut pas aligner ses nuances
 * sur celles du fond : un fond uni, fondu sur les bords, ne laisse pas de couture.
 */
export function flatMood(mood: Mood): Mood {
	const [ground] = mood.palette;
	return { ...mood, palette: [ground, ground, ground, ground, ground] };
}
