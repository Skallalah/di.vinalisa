import type { Photo } from './booklets.ts';

/** Un numéro de la Gazette, le magazine. À ne pas confondre avec le carnet d'une dégustation. */
export interface Magazine {
	number: number;
	date: string;
	title: string;
	/** Les sujets annoncés sur la couverture. */
	headlines: readonly string[];
	editorial: { title: string; paragraphs: readonly string[]; farewell: string };
	/** L'enseignement du mois : des définitions, ou les régions. */
	lesson: 'definitions' | 'regions';
	/** La dégustation racontée dans ce numéro. */
	booklet?: number;
	hasRatPicks: boolean;
	outing?: { title: string; text: string; photos: readonly Photo[] };
}

export const magazineQuote = 'Ne vous demandez plus quoi ramener lorsque vous êtes invités quelque part !';
export const magazineAuthor = { name: 'Lisa Colin', role: 'Créatrice de La Gazette', photo: '/gazette/photos/edito.webp' } as const;

const photo = (index: number, alt: string, width: number, height: number): Photo => ({ src: `/gazette/photos/salon-${index}.webp`, alt, width, height });

/** Les textes sont ceux des numéros envoyés par e-mail, coquilles corrigées. Les coordonnées de la dernière page n'y sont pas. */
export const magazines: readonly Magazine[] = [
	{
		number: 2,
		date: 'Mars 2025',
		title: 'Les régions viticoles',
		headlines: ['Enseignement du mois : découvrir les régions', 'La reco du rat', 'Retour sur le Salon de l’agriculture'],
		editorial: {
			title: 'Enfin la 2e édition !',
			paragraphs: [
				'« Elle est où la Gazette ? » « C’est quoi la fréquence de ta Gazette ? Parce qu’on l’a pas reçue. »',
				'Vous avez été nombreux à me la rappeler et la voici !',
				'Dans ce numéro, nous parcourrons rapidement les différentes régions de France afin que vous vous repériez et reteniez les cépages et AOC qui vous plaisent. Et comme le sait si bien Kenza, ça ne me fera pas de mal de réviser les régions de notre beau pays…',
				'Petite nouveauté de ce numéro : la reco du vin des rats, spéciale dédicace à Zaurus et son rat des villes pour cette idée. J’y mettrai les vins à moins de 10 € que j’ai « dégustés » (en soirée ou en apéro) et qui étaient plutôt pas mal !'
			],
			farewell: 'Bisous et à bientôt dans mes DM'
		},
		lesson: 'regions',
		hasRatPicks: true,
		outing: {
			title: 'Récap’ du Salon de l’agriculture',
			text: 'Il y avait (beaucoup) de vin, donc ça passe :)',
			photos: [
				photo(1, 'Le groupe perché sur un tracteur du Salon', 900, 1200),
				photo(2, 'Le groupe devant un stand, verres et bouteilles à la main', 1200, 900),
				photo(3, 'Le groupe devant le Salon de l’agriculture', 900, 1200),
				photo(4, 'Trois amies en selfie, le plan du Salon à la main', 1200, 900),
				photo(5, 'Un bisou sur la joue, un verre à la main', 695, 927)
			]
		}
	},
	{
		number: 1,
		date: 'Janvier 2025',
		title: 'Le B.A-BA',
		headlines: ['Enseignement du mois : définir un vin', 'Retour sur la dernière dégustation'],
		editorial: {
			title: '« La Gazette », c’est quoi ?',
			paragraphs: [
				'Je lance une gazette mensuelle sur le vin ! Chaque mois, vous recevrez par mail des fiches et des notions (très) succinctes sur le vin : son histoire, sa géographie, et bien plus encore. Je partagerai avec vous ce que j’apprends au fil de mon propre apprentissage, que ce soit des faits historiques, des recommandations de vins ou des anecdotes.',
				'L’idée est de faire très court pour que vous puissiez en quelques minutes apprendre ce que je prends des heures à ficher ! Cette gazette sera également l’occasion de partager les découvertes que je fais, ainsi que de vous faire un petit retour sur les dégustations que j’organise à la maison.',
				'Mon ambition est simple : vous faire découvrir ma passion et notre incroyable patrimoine français, riche de diversité et de savoir-faire. J’espère que cette gazette vous inspirera tout en nourrissant notre envie commune de nous retrouver autour de bons moments et de beaux apéros.'
			],
			farewell: 'Bisous et à bientôt'
		},
		lesson: 'definitions',
		booklet: 1,
		hasRatPicks: false
	}
];

export const findMagazine = (number: string) => magazines.find((magazine) => String(magazine.number) === number);
