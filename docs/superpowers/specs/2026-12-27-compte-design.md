# Mon compte : sobre, et tourné vers la complétude

Demandes de Lenny des 27/12/2026 (première version, puis retours).

La page est **neutre** : le papier de la charte, le bordeaux en touches. Elle n'est pas une des six catégories (univers `account`). Pas de biseau ici.

Trois parties, chacune sur son fond, et une écriture par niveau : la page en capitales inclinées, une partie en grand Newsreader bordeaux, un sujet en Urbanist gras sous un filet. Rien d'autre ne porte l'écriture du titre de la page.

1. **Le chapeau** : photo, nom, pseudo, ville ; une barre de niveau qui ouvre `/compte/niveau` (formats passés et à venir) ; trois chiffres qui mènent aux dégustations, à la collection et aux amis (fictifs tant qu'il n'y a pas de serveur).
2. **Mes succès** : les capsules obtenues (toutes sont sur `/compte/capsules`), la carte du vignoble, les cépages. Le vignoble tient dans une seule carte : chaque région porte le pourcentage de ses appellations déjà bues. Deux doigts la zooment, et les sous-régions montrent alors le leur. Toucher une région l'approche comme dans la collection, rangée à gauche, ses pourcentages à droite. Rien d'autre : le détail des appellations et des bouteilles appartient à la collection.
3. **Mes dégustations** : un aperçu, la page entière sur `/compte/degustations`. Fond noir, celui de la Gazette.

## Règles de calcul

- `progress.ts` : une région avance avec ses **appellations différentes goûtées**, jamais avec le nombre de bouteilles.
- Une **IGP** vaut une AOC. Un **Vin de France** aussi, une fois par région.
- Les totaux comptent les AOC connues de l'app, les IGP de la région et un Vin de France. Les IGP viennent de la liste de l'INAO (74, dont 68 dans nos douze régions), chacune rangée dans une seule région : voir `wine-label.ts`.
- `sub-regions.ts` : les sous-régions sont géographiques. Ce qui couvre toute la région, les IGP et le Vin de France vont dans les « Appellations régionales ». Les pages Régions gardent le classement de la Gazette.
- Un vin sans mention connue teinte à peine sa région et ne la fait pas avancer.
- Une part entamée affiche au moins 1 %, une part incomplète au plus 99 %.
- `experience.ts` : barème **provisoire**. Dégustation 10, fiche 5, capsule 10, 20 ou 30 selon son métal. Lenny fixera le calcul plus tard.
- Cépages : un grain par cépage goûté, à son nom. Sa teinte dit le nombre de vins (1, 2, 3, 4 et plus).
