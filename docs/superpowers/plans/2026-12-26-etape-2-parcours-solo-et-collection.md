# Étape 2 : parcours solo et collection, plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Noter un vin de bout en bout, retrouver sa fiche, et parcourir les 17 vins par région et par cépage, au niveau d'affichage de l'étape 1.

**Architecture:** Les règles (fiche, collection, regroupements) vivent dans `src/lib/domain`, sans Svelte. Un brouillon v2 couvre toutes les étapes ; enregistrer le transforme en fiche du carnet. La collection réunit le catalogue et les vins des fiches. Chaque étape de dégustation est une route.

**Tech Stack:** celle de l'étape 1, sans nouvelle dépendance.

**Spec:** `docs/superpowers/specs/2026-12-26-prototype-divinalisa-design.md`, dont la section « Mise à jour après l'étape 1 et la V33 ».

## Global Constraints

- Niveau d'affichage de l'étape 1 sur chaque écran. Aucune bouteille dessinée, aucune image floue.
- Aucun fait inventé sur le vin. Une donnée absente est masquée ou dite « à confirmer ».
- Seules la couleur et la note sont obligatoires pour enregistrer une fiche.
- Échelle 1 à 5. Tout se règle au toucher simple et au clavier, zones d'au moins 44 px.
- Tout tient à 375 × 667 ; animations réduites respectées ; aucune animation ne bloque la suite.
- `people.webp`, liens SharePoint, PPTX et ZIP n'entrent jamais dans le dépôt.
- Rien n'est mis en ligne.

## Review Focus

1. **Brouillon de l'étape 1 encore sur le téléphone de Lenny** : il se rouvre, complété par des valeurs par défaut (test en tâche 2).
2. **Stockage plein à cause d'une photo** : la fiche est gardée sans la photo et on le dit (test en tâche 2).
3. **Fiche enregistrée sans rien d'autre que couleur et note** : elle a un titre lisible et apparaît dans la collection, sous « Région à confirmer » (test en tâches 2 et 7).
4. **Vin rouge changé en blanc** : les tanins disparaissent du profil et de la fiche (test en tâche 2).
5. **Deux appuis rapides sur Enregistrer** : une seule fiche (test en tâche 6).

## Tasks

### Task 1: Catalogue des 17 vins

**Files:** `src/lib/domain/wine.ts`, `src/lib/domain/tasted-wines.ts` (remplace `demo-wines.ts`), `src/lib/domain/format.ts`, écrans qui les lisent. Test : `src/lib/domain/tasted-wines.test.ts`.

**Produces:** `WineType = WineColor | 'sparkling'` ; `Wine { id, title, type, region?, appellation?, designation?, estate?, winemaker?, vintage?, grapes, priceEuros?, imagePath?, sourceNote?, session?: 1|2|3 }` ; `tastedWines` ; `describeWine(wine): string` (« domaine, millésime », sans trou).

- [ ] Test : 17 vins, 6/7/4 par séance, identifiants uniques, exactement un cépage dominant par vin, 8 régions, Les Gouyats sans région, aucun champ vide `''`.
- [ ] Test : `describeWine` sans millésime ne donne que le domaine ; sans rien, une chaîne vide.
- [ ] RED, implémentation depuis la V33, GREEN, commit.

### Task 2: Fiche complète et carnet

**Files:** `src/lib/domain/tasting-note.ts`, `aromas.ts`, `regions.ts`, `notebook.ts` ; `src/lib/storage/{draft-storage,notebook-storage}.ts` ; `src/lib/state/{draft,notebook}.svelte.ts` + tests.

**Produces:** `Palate { body, tannins, alcohol, acidity, sugar, length }` ; `palateAxes(color)` (sans tanins en blanc) ; `aromaFamilies` (4 familles et 15 arômes de la V33) ; `WineIdentity { region, appellation, estate, grape, vintage, price, photo, comment }`, textes libres ; `TastingNoteDraft` + `palate, aromas, identity, rating: Scale | null` ; `TastingNote = draft + rating + savedAt` ; `completeDraft(draft, savedAt): TastingNote | null` (nul sans note) ; `noteToWine(note): Wine` ; `notebookState.notes/save/find`, `save` renvoie `'saved' | 'saved-without-photo' | 'memory-only'`.

- [ ] Tests des cinq cas ci-dessus, prix « 8,90 » → 8.9, millésime hors 1900–2100 ignoré, contenu illisible → carnet vide.
- [ ] RED, GREEN, commit.

### Task 3: Navigation V33, Mes actus et Mon compte

Onglets : Mes actus `/actus` (accueil), Ressources, +, Régions, Collection ; `/compte` depuis une icône. Fil : les quatre actualités fictives de la V33, signalées comme fictives, sans la photo de groupe. Compte : dégustations, bouteilles, régions explorées, badges des régions et des millésimes. `/profil` redirige vers `/compte`.

- [ ] E2E puis implémentation, commit.

### Task 4: La bouche

`/deguster/bouche` : une forme de vin liquide, une branche par sensation. Toucher ou glisser n'importe où règle la branche la plus proche ; la forme ondule avec ressort et prend la couleur de la robe. Un curseur accessible par sensation. En-tête d'étapes commun (Robe, Bouche, Arômes, Vin) permettant d'y revenir.

- [ ] Test unitaire de `nearestAxis` et `valueAt` (`src/lib/domain/palate-shape.ts`), E2E toucher, clavier, rechargement, 375 × 667, commit.

### Task 5: Les arômes

`/deguster/aromes` : les mots en grand, par famille. En choisir un répand sa couleur dans le fond vivant. Boutons à bascule accessibles.

- [ ] E2E sélection, retrait, conservation, commit.

### Task 6: Identité, note et fiche

`/deguster/vin` : la note remplit le verre (1 à 5) ; région en choix, autres champs libres, photo réduite à 900 px. « Enregistrer » mène à `/collection/<id de la fiche>`, où la fiche complète se révèle : verre, forme de la bouche, arômes, note, commentaire. « Modifier » rouvre le brouillon et remplace la fiche.

- [ ] E2E complet rouge et blanc, note obligatoire, double appui, modification, commit.

### Task 7: Collection par région et par cépage

**Produces:** `src/lib/domain/collection.ts` : `groupWines(wines, 'region' | 'grape')` → groupes `{ name, wines, stats }` ; un assemblage est dans chaque cépage, total non doublé ; `normalizeRegion` (alias de la V33). Carte vectorielle tracée depuis la carte de Lenny (`scripts/trace-map.mjs` → `src/lib/map/france.ts`), composant `FranceMap` qui se déplace vers la sélection.

- [ ] Tests de regroupement, E2E glissement, flèches, retour au même endroit, commit.

### Task 8: Photos

Photos trouvées, détourées, recadrées ; `docs/photos.md` note l'origine et le millésime visible de chacune. Mise en scène sans photo : nom et couleur du vin.

- [ ] Contrôle visuel une par une, poids total, commit.

### Task 9: Finition

- [ ] Fluidité (processeur ralenti 4×), revue visuelle 375 × 667, 393 × 852, ordinateur, animations réduites ; contrôles complets ; relecture indépendante ; envoi ; adresse locale à Lenny.
