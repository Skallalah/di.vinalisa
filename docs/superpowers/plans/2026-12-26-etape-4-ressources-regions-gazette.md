# Étape 4 : ressources, régions et Gazette

Conception : `docs/superpowers/specs/2026-12-26-prototype-divinalisa-design.md`.

## Où se trouve quoi

- **Contenus** : `domain/region-guide.ts` (dix régions), `library.ts` (quinze fiches et leurs données), `anecdotes.ts`, `gazette.ts`. Chaque contenu vient des publications ou de la maquette Di.Vinalisa et porte sa source.
- **Régions** : `/regions` est la carte (`guide/RegionAtlas.svelte`), `/regions/[region]` la fiche.
- **Ressources** : `/ressources/[sheet]` affiche toutes les fiches. `exhibit` choisit l'expérience à manipuler, dans `components/library`.
- **Quiz** : `domain/quiz.ts` tire ses questions de la collection. Une question ne contient jamais sa réponse.
- **Gazette** : un numéro par dégustation, construit à partir des vins. Les PDF sont annoncés « à venir ».
- **Photos** : `domain/region-photos.ts` pour l'affichage, `docs/photos.md` pour les licences.

## Décisions prises en route

- La vinification se regarde dans le verre 3D, dont le jus se colore, au lieu d'une cuve dessinée.
- « Repères » montre les arômes que la personne a notés dans la région.
- La Gazette ne cite ni participants ni coups de cœur : ces informations n'ont pas été fournies.
- Le texte de Di.Vinalisa sur Joseph Capus et l'INAO n'est pas repris, son exactitude reste à vérifier.
- `typeset` pose les espaces insécables à l'affichage, les textes restent saisis simplement.

## À compléter

- Les PDF de La Gazette ; les fiches Corse et Savoie ; une photo de Chardonnay.
