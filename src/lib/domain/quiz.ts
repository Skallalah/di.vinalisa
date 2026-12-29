import { anecdotes, type PortraitName } from './anecdotes.ts';
import { aromaFamiliesOf } from './aromas.ts';
import { normalizeGrape, normalizeRegion } from './collection.ts';
import { famousGrapes } from './evening-options.ts';
import { colorOf } from './evening.ts';
import { bottleSizes, corks, grapeRankings, hueNotes, sheets, vineyardDates, winemaking, type WinemakingScene } from './library.ts';
import type { DrawingName } from '../design/drawings/index.ts';
import { regionGuides, regionSlug } from './region-guide.ts';
import { regionNames, type RegionName } from './regions.ts';
import { robeHues, type RobeHue } from './robe.ts';
import { seededRandom, shuffle } from './seeded-random.ts';
import type { Wine } from './wine.ts';

export type QuizTheme = 'bottles' | 'regions' | 'markers' | 'resources';
export const quizThemes: readonly { id: QuizTheme; title: string; lead: string }[] = [
	{ id: 'bottles', title: 'Mes bouteilles', lead: 'Celles que tu as déjà bues.' },
	{ id: 'regions', title: 'Les régions', lead: 'La carte, les AOC et les cépages.' },
	{ id: 'markers', title: 'Les marqueurs', lead: 'Les robes et les arômes.' },
	{ id: 'resources', title: 'Les ressources', lead: 'Définitions, histoire et vinification.' }
];

/** Ce que la question montre. */
export type QuizPicture =
	| { kind: 'bottle'; wine: Wine }
	| { kind: 'region'; region: RegionName }
	| { kind: 'robe'; hue: RobeHue }
	| { kind: 'aroma'; aroma: string }
	| { kind: 'drawing'; drawing: DrawingName }
	| { kind: 'portrait'; portrait: PortraitName }
	| { kind: 'none' };

export interface QuizTopic {
	/** Toujours la même pour la même question : c'est elle que la progression retient. */
	key: string;
	theme: QuizTheme;
	prompt: string;
	/** Ce sur quoi porte la question, quand l'image ne suffit pas. */
	subject?: string;
	picture: QuizPicture;
	answer: string;
	/** Des réponses fausses, à coup sûr. */
	others: readonly string[];
	/** Où retrouver la réponse. */
	href: string;
}
export interface QuizQuestion extends QuizTopic {
	options: readonly string[];
}

const except = (names: readonly string[], ...excluded: readonly string[]) => [...new Set(names)].filter((name) => !excluded.includes(name));

function askBottles(wines: readonly Wine[]): QuizTopic[] {
	return wines.flatMap((wine) => {
		const subject = [wine.title, wine.estate].filter(Boolean).join(', ');
		const about = { theme: 'bottles' as const, subject, picture: { kind: 'bottle' as const, wine }, href: `/collection/${wine.id}` };
		const topics: QuizTopic[] = [];
		// Une région mise en doute par sa fiche ne fait pas une bonne question.
		if (wine.region && !wine.sourceNote) {
			const answer = normalizeRegion(wine.region);
			topics.push({ ...about, key: `bottles/region/${wine.id}`, prompt: 'De quelle région vient-il ?', answer, others: except(regionNames, answer) });
		}
		const dominant = wine.grapes.find(({ isDominant }) => isDominant);
		if (dominant) {
			// Les autres cépages du vin seraient des réponses à moitié justes.
			const own = wine.grapes.map(({ name }) => normalizeGrape(name));
			const answer = normalizeGrape(dominant.name);
			topics.push({ ...about, key: `bottles/grape/${wine.id}`, prompt: 'Quel est son cépage principal ?', answer, others: except(famousGrapes[colorOf(wine)], ...own) });
		}
		return topics.filter(({ answer }) => !subject.toLowerCase().includes(answer.toLowerCase()));
	});
}

/** Une appellation qui porte le nom d'une région donne la réponse. */
const namesRegion = /alsace|bordeaux|bourgogne|champagne|corse|jura|languedoc|roussillon|loir|provence|rhône|rhone|savoie/i;
const styleNames = { red: 'Du rouge', white: 'Du blanc', rose: 'Du rosé', sparkling: 'Des bulles', sweet: 'Du liquoreux' } as const;

function askRegions(): QuizTopic[] {
	return regionNames.flatMap((region): QuizTopic[] => {
		const { appellations, grapeShares = [], production = [] } = regionGuides[region];
		const about = { theme: 'regions' as const, picture: { kind: 'region' as const, region }, href: `/regions/${regionSlug(region)}` };
		const hidden = { ...about, picture: { kind: 'drawing' as const, drawing: 'appellation' as const } };
		const topics: QuizTopic[] = [{ ...about, key: `regions/map/${region}`, prompt: 'Quelle est cette région ?', answer: region, others: except(regionNames, region) }];
		for (const name of appellations.flatMap(({ names }) => names))
			if (!namesRegion.test(name))
				topics.push({ ...hidden, key: `regions/aoc/${name}`, prompt: 'Dans quelle région se trouve cette AOC ?', subject: name, answer: region, others: except(regionNames, region) });
		for (const { label, shares } of grapeShares) {
			const named = shares.filter(({ name }) => name !== 'Autres');
			const [first] = [...named].sort((a, b) => b.percent - a.percent);
			topics.push({
				...about, key: `regions/grape/${region}/${label ?? ''}`, prompt: 'Quel cépage y est le plus planté ?', subject: label ? `${region}, ${label.toLowerCase()}` : region,
				answer: first.name, others: except([...named.map(({ name }) => name), ...famousGrapes[label === 'En blanc' ? 'white' : 'red']], first.name)
			});
		}
		// Des parts qui ne font pas 100 % sont à vérifier : on n'interroge pas dessus.
		const [first] = [...production].sort((a, b) => b.percent - a.percent);
		if (first && !first.label && production.reduce((sum, { percent }) => sum + percent, 0) === 100)
			topics.push({
				...about, key: `regions/production/${region}`, prompt: 'Qu’y produit-on le plus ?', subject: region,
				answer: styleNames[first.style], others: except(Object.values(styleNames), styleNames[first.style])
			});
		return topics;
	});
}

function askMarkers(): QuizTopic[] {
	const robes = Object.values(robeHues).flatMap((hues) =>
		hues.flatMap(({ id, label }): QuizTopic[] => {
			const about = { theme: 'markers' as const, href: '/ressources/observer-la-robe' };
			const names = except(hues.map(({ label }) => label), label);
			const { age, examples } = hueNotes[id];
			return [
				{ ...about, key: `markers/robe/${id}`, prompt: 'Comment s’appelle cette robe ?', picture: { kind: 'robe', hue: id }, answer: label, others: names },
				{
					...about, key: `markers/age/${id}`, prompt: 'Quel âge a sans doute ce vin ?', subject: `Robe ${label.toLowerCase()}`, picture: { kind: 'robe', hue: id },
					answer: age, others: except(hues.map(({ id }) => hueNotes[id].age), age)
				},
				...examples.map((example): QuizTopic => ({
					...about, key: `markers/example/${example}`, prompt: 'Quelle robe attend-on ?', subject: example, picture: { kind: 'drawing', drawing: 'sens' }, answer: label, others: names
				}))
			];
		})
	);
	// Les familles des rouges contiennent toutes les autres ; un arôme commun aux deux couleurs ne se demande qu'une fois.
	const families = aromaFamiliesOf('red').map(({ label }) => label);
	const familyOf = new Map((['white', 'red'] as const).flatMap((color) => aromaFamiliesOf(color).flatMap(({ label: family, aromas }) => aromas.map((aroma) => [aroma.id, { ...aroma, family }] as const))));
	const aromas = [...familyOf.values()].map(({ id, label, family }): QuizTopic => ({
		key: `markers/aroma/${id}`, theme: 'markers', prompt: 'À quelle famille appartient cet arôme ?', subject: label, picture: { kind: 'aroma', aroma: id },
		answer: family, others: except(families, family), href: '/ressources/sentir-les-aromes'
	}));
	return [...robes, ...aromas];
}

const amount = new Intl.NumberFormat('fr-FR');
/** Le dessin d'infographie qui accompagne chaque étape de la vinification. */
const stepDrawings: Record<WinemakingScene, DrawingName> = {
	harvest: 'panier', crush: 'fouloir', macerate: 'cuve', steep: 'barrique', press: 'pressoir', settle: 'thermometre', ferment: 'cuve', age: 'futs', filter: 'filtre', bottle: 'bouteilles'
};
const litersOf = (liters: number) => `${amount.format(liters)} L`;

function askResources(): QuizTopic[] {
	const about = { theme: 'resources' as const, picture: { kind: 'none' as const } };
	const defined = sheets.filter(({ definition }) => definition);
	const stepsOf = (style: 'red' | 'white', wine: string) => {
		const titles = winemaking[style].steps.map(({ title }) => title);
		return winemaking[style].steps.slice(0, -1).map(({ title, scene }, index): QuizTopic => ({
			...about, key: `resources/step/${style}/${title}`, prompt: 'Quelle étape vient juste après ?', subject: `${title}, pour ${wine}`, picture: { kind: 'drawing', drawing: stepDrawings[scene] },
			answer: titles[index + 1], others: except(titles, title, titles[index + 1]), href: '/ressources/vinification'
		}));
	};
	return [
		...defined.map(({ slug, title, definition }): QuizTopic => ({
			...about, key: `resources/definition/${slug}`, prompt: 'Quel mot se définit ainsi ?', subject: definition,
			answer: title, others: except(defined.map(({ title }) => title), title), href: `/ressources/${slug}`
		})),
		...bottleSizes.map(({ name, liters }): QuizTopic => ({
			...about, key: `resources/size/${name}`, prompt: 'Combien contient cette taille ?', subject: name, picture: { kind: 'drawing', drawing: 'bouteille' },
			answer: litersOf(liters), others: except(bottleSizes.map(({ liters }) => litersOf(liters)), litersOf(liters)), href: '/ressources/bouteille'
		})),
		...corks.map(({ name, cons }): QuizTopic => ({
			...about, key: `resources/cork/${name}`, prompt: 'Quel bouchon a ce défaut ?', subject: cons[0],
			answer: name, others: except(corks.map(({ name }) => name), name), href: '/ressources/bouchon'
		})),
		...anecdotes.map(({ title, date, portrait }): QuizTopic => ({
			...about, key: `resources/anecdote/${date}`, prompt: 'De quand date cette histoire ?', subject: title, picture: { kind: 'portrait', portrait },
			answer: date, others: except(anecdotes.map(({ date }) => date), date), href: '/ressources/anecdotes'
		})),
		...vineyardDates.map(({ period, title }): QuizTopic => ({
			...about, key: `resources/date/${title}`, prompt: 'Que se passe-t-il à cette période ?', subject: period, picture: { kind: 'drawing', drawing: 'calendrier' },
			answer: title, others: except(vineyardDates.map(({ title }) => title), title), href: '/ressources/dates-cles'
		})),
		...grapeRankings.map(({ place, names }): QuizTopic => ({
			...about, key: `resources/ranking/${place}`, prompt: 'Quel cépage est le plus planté ?', subject: place === 'Monde' ? 'Dans le monde' : 'En France', picture: { kind: 'drawing', drawing: 'grappe' },
			answer: names[0], others: names.slice(1), href: '/ressources/cepages-les-plus-plantes'
		})),
		...stepsOf('red', 'un rouge'),
		...stepsOf('white', 'un blanc')
	];
}

/** Toutes les questions que les données de l'app permettent de poser. La réponse est toujours vérifiable. */
export const questionPool = (wines: readonly Wine[]): QuizTopic[] => [...askBottles(wines), ...askRegions(), ...askMarkers(), ...askResources()];

export interface QuizRequest {
	themes: readonly QuizTheme[];
	count: number;
	/** Seulement ces questions, par exemple celles qu'on a ratées. */
	keys?: readonly string[];
}

/** Un quiz à la demande, partagé à parts égales entre les thèmes choisis. */
export function createQuiz(pool: readonly QuizTopic[], { themes, count, keys }: QuizRequest, seed: string): QuizQuestion[] {
	const random = seededRandom(seed);
	const seen = new Set<string>();
	const piles = themes.map((theme) => shuffle(pool.filter((topic) => topic.theme === theme && (!keys || keys.includes(topic.key))), random));
	const chosen: QuizTopic[] = [];
	while (chosen.length < count && piles.some((pile) => pile.length)) {
		for (const pile of piles) {
			// Deux questions sur le même sujet : la seconde aiderait à répondre à la première.
			let topic = pile.shift();
			while (topic && !keys && seen.has(topic.subject ?? topic.key)) topic = pile.shift();
			if (!topic || chosen.length === count) continue;
			seen.add(topic.subject ?? topic.key);
			chosen.push(topic);
		}
	}
	return shuffle(chosen, random).map((topic) => ({ ...topic, options: shuffle([topic.answer, ...shuffle(topic.others, random).slice(0, 3)], random) }));
}
