# Retours sur l'étape 4 : Régions, Ressources et Gazette épurées

**But :** se rapprocher des visuels du ZIP (blanc, noir, gris, un accent bordeaux), une chose à la fois à l'écran, des données issues des infographies, et « Pas de donnée à date » partout où elles manquent.

**Demande :** retours de Lenny du 27 décembre 2026. **Sources :** trois carnets de dégustation, consolidation de la Gazette, 48 publications.

## Règles
- Aucune couleur de fond hors papier, noir et gris clair. Le bordeaux signale ce qui a été goûté ou choisi.
- Un titre sans contenu garde son titre et reçoit la vignette. Une rubrique entièrement vide disparaît.
- Aucun fait ajouté. Les prénoms et les visages des carnets restent hors du dépôt.

## Tâches
1. **Données de région** (`region-guide.ts`) : les douze régions, chiffres de la Gazette, `appellationGroups()` avec la part goûtée par sous-région.
2. **Carte** (`map/appellations.ts`, `region-map.ts`) : position de chaque AOC, cadrage d'une région, bouteilles qui ne se recouvrent pas.
3. **Cépages** (`grapes.ts`) : tous ceux de l'app, deux documentés.
4. **Bibliothèque** (`library.ts`) : textes des infographies, fiches nouvelles (bouchon, vignoble, production, dates, classement, anecdotes).
5. **Gazette** (`gazette.ts`) : date, convives, prix, ordre de service, coups de cœur.
6. **Écrans** : `/regions`, `/regions/[region]` à onglets, `/ressources`, `/ressources/rubrique/[section]`, `/ressources/cepages`, fiches, Gazette à feuilleter.
7. **Vérifications** : Vitest, svelte-check, Playwright, revue visuelle, fluidité.
