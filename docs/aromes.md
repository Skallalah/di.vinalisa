# Les arômes de « Noter un vin »

La liste vit dans `src/lib/domain/aromas.ts`. Un vin rouge et un vin blanc n'ont ni les mêmes catégories ni les mêmes arômes.

## Sources

- [Hachette Vins, Les arômes du vin (PDF)](https://hachette-vins.com/uploads/pdf/LES_AROMES_DU_VIN.pdf) : des listes séparées pour les rouges et les blancs, jeunes ou évolués, et pour les liquoreux. C'est elle qui range un arôme chez les rouges, chez les blancs ou dans les deux.
- [iDealwine, D'où viennent les arômes du vin ?](https://www.idealwine.net/aromes-du-vin-dou-viennent-ils/) : les minéraux, le cèdre, la mandarine, la fleur d'oranger, l'humus. L'article ne précise pas la couleur : ce rangement est le nôtre, à relire.

## Ajouter un arôme

1. L'ajouter à sa catégorie dans `aromas.ts` (`both`, `red` ou `white`).
2. Le dessiner dans `src/lib/design/tasting-aroma-drawings.ts`.
3. Lancer `node scripts/measure-aromas.mjs`, qui mesure chaque dessin pour que tous s'affichent à la même taille.

Les quatre familles simples (fruits, fleurs, minéraux, autres) restent celles de la page « Sentir les arômes » et du quiz. Les fiches enregistrées avant gardent leurs arômes.

## Les marqueurs d'une région

L'onglet « Marqueurs » montre les arômes attendus d'après les cépages du lieu (`src/lib/domain/grape-aromas.ts`). Nos infographies passent d'abord ; sinon, les arômes viennent de ces sources :

- [Hachette Vins, guide des cépages](https://www.hachette-vins.com/tout-sur-le-vin/cepages-vins/P/) et [12 cépages rouges à connaître](https://www.hachette-vins.com/guide-vins/actualite-vin/102/vins-rouges-12-cepages-a-connaitre/)
- [iDealwine, les grands cépages blancs](https://www.idealwine.net/focus-les-grands-cepages-blancs/)
- [France.fr, les vins du Jura](https://www.france.fr/fr/article/5-minutes-pour-tout-savoir-vins-du-jura/)
- Wikipédia, la fiche de chaque cépage

Un cépage sans source sûre n'annonce rien. Le choix et l'ordre des arômes sont les nôtres, à relire.
