# Harmoniser la direction artistique : deux versions à comparer

## Pourquoi

L'app parle aujourd'hui deux langues visuelles. Lenny veut voir les deux harmonisations possibles, entières, pour choisir.

- **Style « application »** : Mes actus, Collection, fiche de vin, Mon compte, Noter un vin, Soirée. Dégradés vivants (`LivingGradient`) teintés par le vin ou le moment, grands titres Newsreader, bouteilles éclairées, bandes inclinées pleine largeur, immersion.
- **Style « Gazette »** : Régions, Ressources, La Gazette. Papier blanc, noir, gris clair (`#ecebe9`, `#e4e2df`, `#dddbd8`), un seul accent bordeaux qui veut dire « goûté » ou « choisi », parallélogrammes, titres en capitales inclinées, filets fins, composition de magazine.

## Les deux versions

| Branche | Ce qui change | Ce qui ne bouge pas |
| --- | --- | --- |
| `da-application` | Ressources et Régions (toutes leurs pages, la Gazette comprise) prennent le style « application » | Tous les autres écrans |
| `da-gazette` | Tous les autres écrans prennent le style « Gazette » : actus, détail d'une actu, collection, fiche de vin, note personnelle, compte, capsules, Noter un vin et ses étapes, soirée (rejoindre, organiser, partie, révélation, bilan), feuilles du bas, bandeau de reprise, barre d'onglets, quiz | Ressources et Régions |

Chaque version va jusqu'au bout : aucun écran ne doit garder l'ancienne langue. Une personne qui passe d'un onglet à l'autre ne doit pas sentir de couture.

## Règles communes

1. **Même app, même contenu.** Aucun texte, aucune donnée, aucun parcours, aucune fonction ne change. Les tests e2e existants restent la preuve ; en modifier un demande une raison écrite dans le commit.
2. **Les retours de Lenny tiennent toujours** : épuré, peu d'informations à la fois, peu de couleurs différentes sur une même page ; France toujours entière, un appui ouvre la région ; un onglet à la fois ; AOC goûtées bien visibles et les autres en retrait ; camemberts ; millésimes en blanc sur noir ; vignette « Pas de donnée à date » ; Gazette à feuilleter.
3. **Niveau exigé** : celui du verre 3D et des bouteilles, digne des meilleures applications mobiles. Verre 3D, capsules, vols de bouteilles et animations sont conservés dans les deux versions ; seul leur décor change.
4. **Le vin n'est jamais dessiné** : photos seulement. Aucun fait inventé sur le vin.
5. **Technique** : Svelte 5 (runes), CSS dans les composants, jetons dans `src/lib/design/tokens.ts` et `src/app.css`, règles métier dans `src/lib/domain`, commentaires en français qui disent pourquoi. Factoriser ce qui se répète (un fond, un en-tête, un bouton) plutôt que recopier. Supprimer ce qui ne sert plus.
6. **Accessibilité** : contraste AA, cibles de 44 px, focus visible, `prefers-reduced-motion` respecté.
7. **Écrans** : 375×667, 393×852 et bureau 1280×800. Rien ne déborde, rien n'est coupé, rien n'est caché par la barre d'onglets.
8. **Fluidité** : 60 images par seconde avec un processeur ralenti 4 fois ; pas de flou animé, un seul dégradé vivant par écran visible.

## Version `da-application` : intentions

- Une ambiance par page, choisie parmi celles qui existent (`src/lib/design`), jamais plusieurs couleurs qui se suivent dans une même page. C'est ce que Lenny avait refusé.
- La carte des régions vit sur un dégradé comme dans Collection ; la page d'une région prend l'ambiance de ses vins.
- Les rubriques des Ressources deviennent de grandes bandes inclinées pleine largeur comme celles des Actus.
- La Gazette garde ses couvertures et ses pages à feuilleter, dans la lumière sombre de l'app.

## Version `da-gazette` : intentions

- Fond papier ou noir franc, aucun dégradé vivant en décor. Le bordeaux ne sert qu'à dire « goûté » ou « choisi ».
- Actus : un magazine, avec de grandes photos nettes, des blocs noirs et gris inclinés. Collection : la carte et les étagères de la page Région. Fiche de vin : la page d'un vin dans un carnet. Compte : les formats de bouteille et les capsules sur papier ou sur noir.
- Noter un vin : le verre 3D sur papier, comme une planche photographiée. Soirée : la version noire, comme les pages intérieures d'un carnet.

## Fini quand

Vitest, svelte-check (0 erreur, 0 avertissement) et Playwright (iphone et android) passent, tous les écrans ont été regardés aux trois tailles, et une relecture indépendante n'a plus de remarque importante.
