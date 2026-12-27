# Di.Vinalisa

Prototype du carnet de dégustation Di.Vinalisa, pensé pour le téléphone et servi par un site web.

## Lancer

```sh
npm install
npm run dev
```

### Essayer sur un téléphone

Le téléphone et l'ordinateur doivent être sur le même Wi-Fi.

```sh
npm run dev:phone
```

Ouvre sur le téléphone l'adresse `Network` affichée dans le terminal.

## Vérifier

| Commande | Rôle |
|---|---|
| `npm run check` | types et composants |
| `npm test` | règles métier et profil du verre |
| `npm run test:e2e` | parcours complets, sur les moteurs de Safari et de Chrome |

La première fois, installe les navigateurs de test avec `npx playwright install webkit chromium`.

## Publier

Chaque ajout dans `main` lance les vérifications, puis met le site à jour sur https://skallalah.github.io/di.vinalisa/ (`.github/workflows/publier.yml`). Si une vérification échoue, le site en ligne ne change pas.

Le site y est servi dans un dossier : toute adresse écrite dans l'app passe par `link()` (`src/lib/paths.ts`).

## Où trouver quoi

| Dossier | Contenu |
|---|---|
| `src/lib/design` | couleurs, rythmes d'animation et ambiances de la charte |
| `src/lib/domain` | vins, robes et fiches, sans aucune dépendance à l'interface |
| `src/lib/glass` | le verre : profil, optique et mouvement du vin |
| `src/lib/components` | éléments d'interface partagés |
| `src/routes` | un dossier par écran |
| `docs/superpowers` | conception et plans |

La fiche en cours est gardée dans le navigateur du téléphone. Rien n'est envoyé ailleurs.

## Remplacer une photo de bouteille

1. Photographie la bouteille de face, droite, sur fond uni, en lumière douce, à 2 400 px de haut au moins.
2. Détoure-la et enregistre-la avec un fond transparent dans `static/bottles/<identifiant du vin>.webp`.
3. Lance `node scripts/trim-bottles.mjs` pour retirer les marges vides.

Les identifiants sont dans `src/lib/domain/demo-wines.ts`.

## Le verre

Le verre est calculé en direct par la carte graphique : la lumière traverse le verre et le vin, qui l'absorbe selon la robe choisie. Si l'appareil n'a pas de carte graphique utilisable ou s'il est trop lent, une photo de la robe prend le relais.
