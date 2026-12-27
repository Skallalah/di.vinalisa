# Mon compte : sobre, et tourné vers la complétude

Demandes de Lenny des 27/12/2026 (première version, puis retours).

La page est **neutre** : le papier de la charte, le bordeaux en touches. Elle n'est pas une des six catégories (univers `account`). Pas de biseau ici.

1. **Mon identité** : photo, nom, pseudo, ville, gardés sur le téléphone. Sous le nom, une barre d'expérience fine et le format atteint.
2. **Trois chiffres** qui mènent à leur page : dégustations, bouteilles, amis (fictifs tant qu'il n'y a pas de serveur).
3. **Mes dégustations** : un aperçu, la page entière sur `/compte/degustations`.
4. **Mes capsules** : une rangée qui défile. En toucher une ouvre `/compte/capsules` sur son détail.
5. **Mes statistiques** : la carte, puis les régions qui s'ouvrent sur leurs sous-régions, puis leurs appellations, puis les cépages.

## Règles de calcul

- `progress.ts` : une région avance avec ses **appellations différentes goûtées**, jamais avec le nombre de bouteilles.
- Une **IGP** vaut une AOC. Un **Vin de France** aussi, une fois par région.
- Les totaux comptent les AOC connues de l'app, les IGP de la région et un Vin de France. Les IGP viennent de la liste de l'INAO (74, dont 68 dans nos douze régions), chacune rangée dans une seule région : voir `wine-label.ts`.
- Un vin sans mention connue teinte à peine sa région et ne la fait pas avancer.
- Une part entamée affiche au moins 1 %, une part incomplète au plus 99 %.
- `experience.ts` : barème **provisoire**. Dégustation 10, fiche 5, capsule 10, 20 ou 30 selon son métal. Lenny fixera le calcul plus tard.
- Cépages : un grain par cépage goûté, à son nom. Sa teinte dit le nombre de vins (1, 2, 3, 4 et plus).
