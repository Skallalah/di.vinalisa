# Mon compte : qui je suis, mon expérience, ma progression

Demande de Lenny (27/12/2026) : des infos personnelles et des amis, une expérience repliée, des réussites qui montrent la complétude, moins de texte et d'animation.

1. **Mes infos** : photo, nom, pseudo, ville. Gardés sur le téléphone, rien n'est envoyé. Trois chiffres touchables : dégustations, bouteilles, amis.
2. **Mes amis**, en haut. Ils restent ceux, fictifs, du fil d'actus : il n'y a pas encore de serveur, donc pas d'invitation.
3. **Mes dégustations** : les trois de la Gazette et les soirées vécues dans l'app.
4. **Mon expérience**, repliée : le format et la dernière capsule. La bouteille des formats est une photo sans étiquette.
5. **Ma progression**, sur papier : régions, sous-régions et AOC, cépages.

## Règles de calcul (`src/lib/domain/progress.ts`)

- Une région ou une sous-région avance avec ses **AOC différentes goûtées**, jamais avec le nombre de bouteilles.
- Le total est celui des AOC que l'app connaît (250), pas le nombre officiel : on peut ainsi atteindre 100 %. La fiche d'une région, elle, peut afficher le nombre publié.
- Un vin sans AOC teinte légèrement sa région mais ne la fait pas avancer.
- Une part entamée affiche au moins 1 %, une part incomplète au plus 99 %.
- La teinte de la carte suit la racine du pourcentage, pour que la première AOC se voie.

Retirés du compte : les bouteilles par couleur, le vin idéal, mes fiches et « Noter un vin ». Les fiches restent dans la collection.
