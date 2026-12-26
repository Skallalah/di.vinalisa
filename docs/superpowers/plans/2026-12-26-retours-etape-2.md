# Retours sur l'étape 2 : actus et notation

Source : retours de Lenny du 26 décembre 2026. « Mon compte » fait l'objet d'une passe séparée.

- **Actus** : bandeaux compacts de trois types (soirée, bouteille, lieu) ; `/actus/[activityId]` montre le détail en grand et s'ouvre depuis le bandeau touché.
- **Bouche** : la longueur quitte l'araignée.
- **Longueur** (`/deguster/longueur`) : intensité de 0 à 10, toutes les 2 secondes jusqu'à 12. La durée est lue sur la courbe, là où elle passe sous 2. Les anciennes notes de 1 à 5 sont traduites en courbe.
- **Arômes** : une icône par arôme ; « Écrire » ajoute le sien (`customAromas`).
- **Étiquette** : région sur la carte, puis appellations et cépages de cette région (`terroirs.ts`), saisie libre toujours possible ; monocépage ou assemblage.

## Mon compte

- **Niveau** : un format de bouteille, de la Demie au Nabuchodonosor (`discoveries.ts`). Il monte avec les découvertes distinctes (régions, appellations, cépages, arômes proposés, robes), jamais avec la quantité.
- **Badges** : douze capsules de champagne en 3D (`src/lib/caps`), en cuivre, argent puis or (`badges.ts`). Deux restent scellées jusqu'aux soirées. Sans carte graphique, une version dessinée les remplace.
- **Récompense** : enregistrer une fiche compare le carnet avant et après, et montre ce qui vient d'être débloqué (`rewards.svelte.ts`).
- **Statistiques** : carte des régions, bouteilles alignées par couleur, cépages dont la taille suit la fréquence, vin idéal (moyenne des vins notés 4 ou plus).
