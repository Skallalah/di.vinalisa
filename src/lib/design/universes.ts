import { colors } from './tokens.ts';

/**
 * « Six catégories, six couleurs » : la charte donne un sens à chaque couleur. Un fond dit où l'on est,
 * jamais quel vin on regarde. La couleur du vin ne se voit que dans le vin : verre, bouteille, part de cépage.
 *
 * Chaque onglet a aussi la sienne : bordeaux pour les actus, beige pour le compte, rose pour les régions,
 * brun pour la collection, noir pour les ressources, et tout le logo pour le « + ».
 *
 * - learn : Apprendre, notions et théorie. Définitions, vignoble.
 * - regions : la carte et les pages des régions. La terre cuite de la charte, éclaircie en rose.
 * - taste : Déguster, mets et vins. Robes, arômes, cépages, mon palais.
 * - tasting : Noter un vin. Le dégradé du logo, éclairci : sur du bordeaux, on juge mal la couleur d'un vin.
 * - drink : Boire, reco et découvertes. Ma collection, les bouteilles, où acheter.
 * - share : Partager, dégustations et événements. Les actus.
 * - quiz : Quiz, culture et histoire.
 * - curiosity : Fun Facts, anecdotes et infos insolites.
 * - account : hors des six catégories. Mon compte et mes amis, sur le beige de la charte.
 * - gazette : l'autre support de la charte. La Gazette, et les soirées qu'elle raconte.
 */
export type Universe = 'learn' | 'regions' | 'taste' | 'tasting' | 'drink' | 'share' | 'quiz' | 'curiosity' | 'account' | 'gazette';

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

/** Les couleurs du logo, à pleine force : le fond du « + », le cœur de l'app. */
export const logoPalette = [colors.wine, colors.terracotta, colors.brown, '#8F8580', '#C27A70'] as const;

export const universes: Record<Universe, Mood> = {
	learn: { ...onLight, palette: [colors.paper, '#FFFFFF', '#F0EDE8', '#FFFFFF', '#F2EFEB'] },
	regions: { ...onLight, palette: ['#E6BDB6', '#F2D6D0', '#D8A39B', '#EFCFC9', '#DBA9A1'] },
	account: { ...onLight, palette: [colors.linen, '#F7F3EE', '#E2D9CF', '#E5DDD4', '#F5F0EA'] },
	share: { ...onDark, palette: [colors.wine, '#7F2828', '#4B1010', '#742323', '#531414'] },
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
