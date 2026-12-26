# Di.Vinalisa : design du prototype

Statut : approuvé par Lenny le 26 décembre 2026. Les décisions de Lenny sont marquées **[Lenny]**, les choix proposés **[proposition]**.

## Intention

Di.Vinalisa est un compte Instagram (pédagogie du vin) et une Gazette (retours de soirées de dégustation). L'application, servie par un site et pensée pour le mobile, prolonge les deux.

**[Lenny]** Deux usages d'importance égale :
1. **Solo** : noter et ficher les vins qu'on déguste.
2. **Soirée** : se connecter à la soirée, découvrir les vins de façon ludique ; les fiches rejoignent le profil, avec badges et autres éléments pseudo-gamifiés.

**[Lenny]** Tous les écrans doivent être spectaculaires : visuels de bouteilles très travaillés, animations au scroll et pendant la dégustation, UI/UX irréprochable et très propre sur les fiches. Le niveau visé est celui des meilleures applications mondiales, dans la DA de Di.Vinalisa.

## Objectifs du prototype

- Aligner la vision (DA, animations, parcours) sur un prototype utilisable sur un vrai téléphone.
- Pouvoir retoucher un écran, son style ou une animation sans toucher au reste.
- Démontrer les deux parcours de bout en bout : solo et soirée (simulée).

## Hors périmètre du prototype

- **[Lenny]** Enregistrement durable de vraies dégustations : cela attendra. Les fiches du prototype peuvent être perdues d'une version à l'autre.
- Comptes, serveur, vraie synchronisation entre téléphones, publication sur les stores.
- Scan d'étiquette, base de vins externe, achat de vin, notifications.
- Rédaction des contenus manquants : on n'invente ni chiffre ni fait sur le vin.

## Ce qui serait un échec, même si tout fonctionne

- Un formulaire habillé : une suite de boutons de 1 à 5, comme dans le V17.
- Des animations qui ralentissent la saisie. On déguste un verre à la main, en parlant.
- Une app générique où l'on ne reconnaît pas Di.Vinalisa.
- Un ton qui pousse à boire davantage. Badges et points récompensent la découverte (régions, cépages, justesse), jamais la quantité bue.

## Approches étudiées

| Voie | Avantage | Limite |
|---|---|---|
| A. HTML/JS pur | Rien à installer | Navigation et composants à recoder ; risque de retomber dans le bloc unique du V17 |
| **B. Svelte + Vite, retenue [Lenny]** | Un écran = un fichier HTML/CSS/JS ; rechargement immédiat ; transitions intégrées | Étape de compilation |
| C. React Native / Expo | Gestes, vibrations et fluidité natifs | Itération visuelle plus lourde ; site moins naturel |

**[Lenny]** B suffit pour l'instant ; on se permet d'évoluer vers C pour les animations.

Conséquence **[proposition]** : en cas de passage à C, les écrans Svelte seraient à réécrire. On protège donc ce qui peut suivre : données, règles (scores, badges, déroulé de soirée) et valeurs de style (couleurs, espacements, durées, courbes) vivent hors des composants, en TypeScript sans dépendance à Svelte. On envisage C seulement si une animation précise, testée sur téléphone, reste insuffisante sur le web après optimisation. Emballer l'app web pour les stores (type Capacitor) est une étape intermédiaire possible.

## Navigation

Cinq entrées, comme dans le V17 : **Profil · Ressources · + · Régions · Collection**.

- **[Lenny]** Ressources et Régions sont toujours disponibles, comme onglets permanents. **[proposition]** Cela vaut aussi pendant une dégustation ou une soirée : on peut consulter une ressource puis reprendre exactement où l'on en était, grâce à un bandeau « Reprendre ».
- Le bouton **+** ouvre trois choix : Noter un vin · Rejoindre une soirée · Organiser une soirée.

## Parcours solo

```
+  →  Rouge / Blanc  →  Robe  →  Bouche  →  Arômes  →  Identité & note  →  Fiche créée → Collection
```

- **Robe** : un grand verre occupe l'écran. On choisit la teinte (pourpre, grenat, rubis, tuilé ; argenté, jaune pâle, jaune or, ambré), et le vin change de couleur. Intensité, limpidité et viscosité modifient le rendu en direct.
- **Bouche** : corps, tanins (rouges seulement), alcool, acidité, sucre et longueur, réglés par glissement sur une forme qui dessine peu à peu le profil du vin.
- **Arômes** : familles du V17 (fruits, fleurs, minéraux, autres), sélection multiple, illustrations dans l'esprit des posts « Le Pinot Noir ».
- **Identité & note** : région, AOC, domaine, cépage, millésime, prix, photo, note de 1 à 5, commentaire. Tout est facultatif sauf la couleur et la note.
- **Fiche** : la dernière étape assemble le tout en une fiche soignée, consultable et modifiable.

Chaque réglage reste utilisable au toucher simple et au clavier. Les données gardent l'échelle 1 à 5 du V17. Un brouillon est conservé si l'on quitte.

## Parcours soirée (simulé)

**[proposition, présentée à Lenny, sans objection]**

1. **Rejoindre** par code ou QR (factice), puis salle d'attente avec les participants qui arrivent.
2. **Vin suivant** : l'hôte lance le vin n°1, bouteille masquée.
3. **Dégustation à l'aveugle** : même fiche que le solo, avec des paris sur la région, le cépage et le millésime.
4. **Révélation** : la bouteille se dévoile en même temps pour tous. C'est le moment fort de l'app.
5. **Scores** : points sur la justesse des paris, puis vin suivant. Le classement se fait au total des points.
6. **Bilan** : podium des participants, bouteille préférée de la table, carte des régions dégustées. Les fiches rejoignent la collection et les badges se débloquent.

### Côté hôte

**[Lenny]** L'hôte ne joue pas : il gère la soirée. Il ne parie pas, n'a pas de score et ne figure pas au podium. **[proposition]** Il ne remplit pas non plus de fiche pendant la soirée.

**[proposition]** Ses écrans, dans l'ambiance noire de la soirée :
1. **Préparer** : nom, date, liste ordonnée des vins avec leur identité complète et leur photo. Région, cépage dominant et millésime sont requis pour compter les points ; s'il en manque un, ce pari n'est pas proposé.
2. **Accueillir** : code et QR à montrer, participants qui arrivent.
3. **Animer** : vin en cours, qui a terminé, puis trois actions : lancer le vin, révéler, passer au suivant. Il peut révéler sans attendre les retardataires.
4. **Clore** : bilan de la soirée, visible par tous.

### Simulation

Le prototype montre les deux rôles sur un seul téléphone. « Rejoindre une soirée » : je suis participant, l'hôte et les autres sont simulés. « Organiser une soirée » : je suis l'hôte, les participants sont simulés et jouent les vins que j'ai saisis. Le déroulé est une suite d'états explicite, séparée de l'interface, pour y brancher un vrai temps réel plus tard.

**[proposition]** Les paris se font en touchant une réponse, sans rien taper : quatre régions, quatre cépages et une molette pour le millésime.

Barème de départ, ajustable : région 3 points ; cépage dominant 3, cépage secondaire d'un assemblage 1 ; millésime exact 2, à un an près 1. Les cépages sont enregistrés sous forme de liste, avec le dominant identifié et le pourcentage s'il est connu. « Fin nez » demande le cépage dominant.

## Autres écrans

- **Profil** : dégustations, bouteilles, badges, fil d'amis (fictif et signalé comme tel). Badges de départ : les deux du V17 (trois régions ; deux millésimes d'une même AOC), plus « Première soirée » et « Fin nez » (cépage deviné à l'aveugle).
- **Collection** : étagère de grandes bouteilles, filtres par région et cépage, statistiques.
- **Fiche bouteille** : bouteille plein écran, lumière et profondeur au scroll ; les informations se révèlent autour d'elle.
- **Ressources** : Définir, Déguster, Découvrir, et les six univers de la charte avec leurs couleurs (Apprendre, Quiz, Déguster, Partager, Boire, Fun Facts). La Gazette y garde son univers noir.
- **Régions** : carte de France zoomable redessinée en vectoriel, fiches avec les onglets du V17 (Infos, AOC, Cépages, Bouteilles, Marqueurs).

Tous les contenus existants du V17 sont repris, hors photos et noms de personnes réelles. Un contenu manquant est masqué ou marqué « à venir ».

**[proposition]** Le V17 contient peu de matière : une région détaillée, une question de quiz, une anecdote. La charte y ajoute des posts sur l'Alsace, les AOC, le pinot noir et les parties de la bouteille. L'étape 4 livre donc un exemplaire complet de chaque modèle (la Loire et l'Alsace, le pinot noir, un numéro de Gazette avec participants fictifs), à remplir ensuite avec les contenus de Di.Vinalisa.

## Direction artistique

- **Couleurs de la charte** : bordeaux `#651B1B`, terre cuite `#B66A63`, brun `#8B6858`, beige `#EDE7E0`, blanc cassé `#F8F7F5`, gris `#A6A6A6`, noir pour la Gazette et la soirée. Le gris n'est pas utilisé pour du petit texte sur fond clair.
- **Signature** : le dégradé flou du logo devient une matière vivante (fonds, transitions, révélation), teintée selon le vin.
- **Motifs repris** : bandeaux inclinés, titres capitales grasses + italique serif, verres vus de côté.
- **Deux ambiances** : claire pour le solo et les ressources, noire pour la soirée et la Gazette.
- **Polices** : la charte cite The Youngest Serif, Radley et Century Gothic. Radley est libre. Les deux autres sont a priori commerciales : on n'intègre leurs fichiers que si Lenny détient une licence web. En attendant, substituts libres proches, déclarés à un seul endroit pour pouvoir les remplacer.
- **Bouteilles [Lenny]** : rendu ultra réaliste, à partir de photos de qualité supérieure qui seront fournies. Aucun dessin ni SVG de bouteille s'il n'atteint pas ce réalisme.
  - **[proposition]** Prise de vue : bouteille de face, droite et entière, fond uni, lumière douce, au moins 2 400 px de haut, même cadrage pour toutes. Détourage en image transparente, puis lumière et ombre ajoutées par l'app.
  - **[proposition]** Vin ajouté par l'utilisateur : sa photo, cadrée avec soin. Le détourage automatique sera essayé à l'étape 2 et gardé seulement si le résultat est propre. Sans photo : une vraie photo de bouteille sans étiquette, choisie selon la forme (bordelaise, bourguignonne, flûte, champenoise) et la couleur.
  - Les bouteilles actuelles (environ 200 px de large) servent de doublures pour régler la mise en page et le mouvement. Elles ne permettent pas de juger la finition.

## Animation

- Chaque animation sert un moment : remplir, révéler, enchaîner, récompenser.
- Durées et courbes communes, définies une seule fois. Les gestes répondent immédiatement et une animation n'empêche jamais de continuer.
- Objectif : 60 images par seconde sur un iPhone récent. Les effets au scroll utilisent les capacités natives de Safari 26 ; un navigateur plus ancien voit une version statique correcte.
- Le réglage système « réduire les animations » est respecté.

## Données et confidentialité

- Tout est stocké dans le navigateur. Les vins de démonstration sont séparés des vins personnels et ne comptent ni dans les statistiques ni dans les badges, sinon « trois régions » serait débloqué dès l'ouverture.
- Les images de personnes réelles (soirées, participants) et leurs noms n'entrent pas dans le dépôt : ils sont remplacés par des participants fictifs. L'historique Git conserve tout, et le dépôt pourrait devenir public un jour.
- Le ZIP et le PowerPoint sources ne sont pas versionnés ; seuls les éléments utiles en sont extraits.

## Dépôt

- **[Lenny]** GitHub personnel et privé. **[proposition]** Nom `di.vinalisa`, sur le compte `Skallalah`.
- Rien n'est mis en ligne pendant cette phase : test sur téléphone via le réseau local.

## Ordre de construction

1. **Socle et moment de vérité** : navigation, style, fiche bouteille et étape Robe, au niveau de finition visé. Lenny valide la direction sur son téléphone avant la suite. La finition de la bouteille se juge avec au moins une photo définitive ; son absence ne bloque ni la mise en page ni l'étape Robe.
2. Parcours solo complet et collection.
3. Soirée simulée, scores et badges.
4. Ressources, Régions, Profil et Gazette au même niveau.

## Validation

- Tests automatiques sur les règles : scores, badges, déroulé de soirée, sauvegarde.
- Les deux parcours vérifiés de bout en bout dans un navigateur au format mobile.
- Revue visuelle par Lenny à la fin de chaque étape.

## Laissé au constructeur

Bibliothèque d'animation et technique de rendu du verre, organisation des fichiers, substituts de polices, détails de mise en page et de formulation.

## Mise à jour après l'étape 1 et la V33

Statut : approuvé par Lenny le 26 décembre 2026. En cas de contradiction, cette section l'emporte sur ce qui précède.

**[Lenny]** Le niveau d'affichage de l'étape 1 est validé. Il devient la référence pour tous les écrans suivants.

**[Lenny]** La V33 du prototype HTML fait foi pour les contenus et les parcours de la collection, des actus et des régions. **[proposition]** On en reprend les contenus et les fonctions, pas la mise en page : chaque écran est redessiné au niveau de l'étape 1.

### Navigation

**[proposition, d'après la V33]** Mes actus · Ressources · + · Régions · Collection. L'app s'ouvre sur Mes actus. Le profil devient « Mon compte », ouvert par une icône depuis Mes actus.

### Vins

- Les 17 vins des trois dégustations Di.Vinalisa (6, 7 et 4) remplacent les 4 vins de démonstration.
- **[proposition]** Comme dans la V33, ils comptent dans la collection, les statistiques et les badges : ce sont de vraies dégustations. Cela remplace la règle « les vins de démonstration ne comptent pas ».
- Il y a désormais trois types : rouge, blanc et effervescent.
- Une donnée absente reste absente. Les Gouyats n'ont pas de région : le vin est rangé dans « Région à confirmer ».

### Photos de bouteilles

- **[Lenny]** Elles sont fournies par l'organisateur de la soirée, ou trouvées sur internet.
- **[proposition]** L'organisateur ajoute la photo de chaque vin quand il prépare sa soirée.
- **[proposition]** Pour les 13 vins sans photo, on cherche d'abord le visuel officiel du domaine, au bon millésime, et on note l'adresse d'origine. Un visuel d'un autre millésime est signalé et n'est jamais retouché pour paraître exact.
- Ces images appartiennent à leurs auteurs. Elles conviennent à un prototype privé ; avant toute mise en ligne, il faudra l'accord des domaines ou des photos à nous.
- Sans photo de qualité suffisante, l'écran est composé autour du nom et de la couleur du vin. Jamais d'image floue ni de bouteille dessinée.

### Collection

Deux vues, par région et par cépage. On passe d'une région ou d'un cépage à l'autre par glissement ; la carte, les repères (cépages ou régions, AOC, bouteilles, part de la collection) et l'étagère changent ensemble. Un assemblage apparaît sous chacun de ses cépages sans être compté deux fois dans le total.

### Mes actus, Ressources, Régions et Gazette

- **Mes actus** : fil d'amis fictifs, signalé comme tel.
- **Ressources** : Définir, Déguster, Découvrir et La Gazette, avec les fiches de la bibliothèque éditoriale et leurs sources.
- **Régions** : premier appui pour sélectionner, second pour ouvrir. Dix régions ont un contenu ; Savoie et Corse sont « à venir ».
- **La Gazette** : les liens SharePoint de la V33 contiennent un nom et une adresse professionnelle, et demandent un droit d'accès. Ils n'entrent pas dans le dépôt. Les numéros sont annoncés « à venir » tant que les PDF ne sont pas fournis.
- La photo de groupe `people.webp` reste exclue.

### Ordre de construction

Inchangé. L'étape 2 couvre le parcours solo complet, les 17 vins et leurs photos, la collection par région et par cépage, et la nouvelle navigation. Mes actus et Mon compte y ont une première version simple ; leur version aboutie reste à l'étape 4.
