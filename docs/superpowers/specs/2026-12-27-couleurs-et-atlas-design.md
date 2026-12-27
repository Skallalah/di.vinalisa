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

- Loire : contours, textes et cépages du fichier « Trouver la Loire » ; Auvergne ajoutée d'après l'INAO.
- Autres régions : contours simplifiés d'après l'INAO (licence ouverte, novembre 2026).
- Climat, sols, surfaces, parts de production : encadrés de Wikipédia (CC BY-SA).
- Cours d'eau : Sandre ; côtes : GSHHG.
- Textes des sous-régions hors Loire : rédigés pour l'app, à relire par Lisa (`scripts/atlas/regions.json`).

Les images de cartes au logo d'un éditeur ne sont pas reprises.
