# Une couleur, un sens : la charte appliquée à toute l'application

## Pourquoi

Lenny, après avoir comparé les deux versions : la base est `da-application`, mais il y a trop de couleurs dans les Actus et les Régions, et le fond passe trop facilement du jaune au rouge. La charte (« Six catégories, six couleurs ») donnait pourtant un sens précis à chaque couleur.

## La règle

**Le fond dit dans quelle catégorie on est, jamais quel vin on regarde.** La couleur du vin ne se voit que dans le vin : le verre, la bouteille, la part d'un cépage.

| Catégorie | Couleur | Écrans |
| --- | --- | --- |
| Apprendre, notions et théorie | blanc cassé `#F8F7F5` | Régions, définitions, vignoble et production |
| Déguster, mets et vins | bordeaux `#651B1B` | Noter un vin, robes, arômes, bouche, cépages, compte, mes notes |
| Boire, reco et découvertes | brun `#8B6858` | Collection, fiche d'une bouteille, caviste |
| Partager, dégustations et événements | beige `#EDE7E0` | Actus |
| Quiz, culture et histoire | gris `#A6A6A6` | Quiz |
| Fun Facts, anecdotes et infos insolites | terre cuite `#B66A63` | Anecdotes, dates clés, cépages les plus plantés |
| La Gazette | noir | Gazette, soirées |

- Une seule catégorie par page. Le dégradé vivant ne contient que des nuances de la même couleur.
- L'onglet Ressources est la légende : ses six bandes portent les couleurs exactes de la charte.
- Le bordeaux est aussi la couleur des titres et des actions sur les pages claires, comme dans la charte.
- En soirée, seules la révélation d'un vin et la bouteille préférée de la table passent du noir au bordeaux.

Le tout est défini à un seul endroit : `src/lib/design/universes.ts`.

## Choix faits sans validation de Lenny

- La charte ne parle ni du compte, ni de la collection, ni des soirées : leur rattachement est une proposition.
- Les rubriques Définir, Déguster, Découvrir deviennent celles de la charte : Apprendre, Déguster, Boire, Fun Facts.
- Les arômes choisis ne teintent plus le fond.
- En soirée, les étapes de dégustation (robe, bouche, longueur, arômes) sont bordeaux, comme en solo : on y déguste. La salle, les paris et le bilan restent noirs.
- Sur la terre cuite, les titres sont blancs et le texte courant noir : le blanc y est trop peu contrasté en petit.

## La production d'une région

Un vrai verre 3D (`WineGlass`) par type de vin, rempli à hauteur du pourcentage. Il est déjà servi et ne bouge pas : une seule image dessinée, aucun geste. Sous 12 %, le niveau montré reste à 12 % pour rester visible ; le chiffre est exact. Sans WebGL, un verre dessiné au trait garde le bon niveau.
