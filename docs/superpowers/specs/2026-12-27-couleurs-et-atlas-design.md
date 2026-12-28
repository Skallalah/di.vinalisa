# Une couleur par onglet, un atlas par région

## Couleurs

| Onglet | Couleur |
|---|---|
| Mes actus | rouge bordeaux |
| Mes ressources | noir |
| « + » | mélange du logo, le verre 3D se sert à l'ouverture |
| Régions | rose, tiré du terracotta de la charte |
| Collection | marron |
| Mon compte | beige |

## Régions

Trois niveaux sur une même carte, qui s'approche au lieu de changer d'écran :

- `/regions/loire` : les sous-régions, chacune sa couleur ;
- `/regions/loire/touraine` : ses AOC, numérotées sur la carte et dans la liste ;
- `/regions/loire/touraine/cheverny` : le contour de l'AOC, avec la précédente et la suivante.

`aoc` remplace la sous-région pour une appellation qui couvre toute la région.
Les rubriques sont les mêmes à chaque niveau : AOC, Terroir, Cépages, Bouteilles, Repères.
Une donnée inconnue s'affiche « Pas de donnée à date ».

## Données

`scripts/atlas/trace.py` écrit `src/lib/map/atlas/*.json`, une carte par région, chargée à l'ouverture.

- Loire : textes et cépages du fichier « Trouver la Loire » ; contours refaits d'après l'INAO, Haut-Poitou et Auvergne compris.
- Contour d'une AOC : ses communes, là où les vignes ne sont pas loin, comme sur les cartes d'éditeur données en modèle.
- `src/lib/map/ground.json` : la France entière, ses départements, ses fleuves et ses voisins, la même sous les douze cartes. Rien n'est coupé.
- `src/lib/map/atlas/details/` : les vraies vignes et les villages d'une sous-région, chargés quand on s'en approche.

La carte occupe tout le haut de l'écran, titre compris ; le reste glisse dessus. On arrive de la France entière.
Deux doigts zooment : de près, les noms des AOC, leurs vignes et leurs villages ; de loin, la France. « Recentrer » ramène au lieu.
- Autres régions : contours simplifiés d'après l'INAO (licence ouverte, novembre 2026).
- Climat, sols, surfaces, parts de production : encadrés de Wikipédia (CC BY-SA).
- Cours d'eau : Sandre ; côtes : GSHHG.
- Textes des sous-régions hors Loire : rédigés pour l'app, à relire par Lisa (`scripts/atlas/regions.json`).

Les images de cartes au logo d'un éditeur ne sont pas reprises.

## Révision du 28 décembre 2026

Cette partie remplace ce qui la contredit plus haut.

- **Fonds** : Régions en lin, Mon compte en papier. Le « + » reste bordeaux et ouvre une demi-feuille aux coins arrondis.
- **Carte de France** : titre dans un bandeau noir de la hauteur de celui des actus, sans compteur.
- **Page d'un lieu** : la carte, une vignette par couleur de vin, puis Terroir, Cépages, AOC, Bouteilles, Marqueurs. Ni région suivante, ni source, ni nombre d'AOC goûtées.
- **AOC** : un seul niveau de dossiers, les sous-régions puis les AOC régionales. Numéro bordeaux : un vin y a été goûté. Sceau au trait : premier cru ; sceau plein : grand cru (`cru-ranks.ts`).
- **Cépages** : la même grappe partout (`GrapeBunch.svelte`). Taille : l'importance. Couleur : déjà goûté. Les grains sont rendus par `scripts/grapes/render-berries.mjs`.
- **Marqueurs** : arômes attendus d'après les cépages, en couleur une fois notés dans un vin du lieu.

## Retours de Lenny sur cette révision

Cette partie remplace ce qui la contredit plus haut.

- **Données** : l'app ne montre que ce que Di.Vinalisa a fourni. Climats, sols, surfaces, parts et arômes repris d'encyclopédies sont retirés. Restent de l'extérieur les contours et les noms d'AOC (INAO), la liste des AOC à premiers crus (`cru-ranks.ts`) et les suggestions de saisie (`terroirs.ts`).
- **Donnée absente** : le titre et l'icône restent, avec `NoData.svelte` dessous. Le même élément partout, y compris « Pas de bouteille ».
- **Bandeaux** : actus en bordeaux, ressources et régions en noir, même hauteur (`TitleBand.svelte`). Le reste des actus est beige.
- **Page d'un lieu** : en haut, les couleurs de vin sans part. Les verres et leurs pourcentages seulement quand les parts ont été fournies.
- **AOC** (`vineyard-tree.ts`) : AOC régionales, AOC sous-régionales, AOC locales. Un cru se range toujours sous son AOC, derrière un sceau : grand cru, premier cru ou cru. Un grand cru partagé par deux villages figure sous les deux.
- **Cépages** : deux petites grappes pour choisir la couleur, sans légende.
- **Bouteilles** : rouges, blancs, effervescents, partout (`ColorShelves.svelte`).
