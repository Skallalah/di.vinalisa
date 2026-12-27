# Les ressources, version complète

Demande du 27 décembre 2026.

- **Définir un vin** : sept fiches dans le style des infographies (mot, genre, bandeau brun). « Cépages les plus plantés » et « Dates clés » passent dans Apprendre.
- **Boire** : retour sur les bouteilles goûtées, bouteilles recommandées, lieux.
- **Recommandations** (`domain/recommendations.ts`) : trois gammes selon le prix, moins de 10 €, de 10 à 20 €, 20 € et plus. Ces seuils sont un choix à confirmer.
- **Lieux** (`domain/places.ts`) : ajouter un lieu, c'est ajouter une entrée avec sa position, ses photos et son `kind` (`shop` ou `bar`). La carte se charge seulement sur cette page.
- **Quiz** (`domain/quiz.ts`) : les questions se tirent des données de l'app, une nouvelle bouteille en crée de nouvelles. Les réponses restent sur le téléphone (100 derniers quiz).
- **Gazette** : deux piles, les carnets (`domain/booklets.ts`) et les numéros (`domain/magazines.ts`). Le classement suit l'escalier des carnets ; le numéro 1 n'a que des coups de cœur, sans rang.
- **Participants** : prénoms seuls. Le lien vers un profil ne connaît que le compte de ce téléphone, faute de serveur.
- Le téléphone et l'e-mail imprimés dans les Gazettes ne sont pas repris.
