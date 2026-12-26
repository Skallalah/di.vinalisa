# Étape 3 : la soirée simulée, scores et badges

Conception : `docs/superpowers/specs/2026-12-26-prototype-divinalisa-design.md`, section 3.

## Où se trouve quoi

- **Règles, sans interface** : `domain/evening.ts` (suite d'états, barème, classement, bilan), `evening-options.ts` (quatre réponses par pari), `evening-simulation.ts` (gestes des personnes simulées), `demo-evening.ts` (la soirée de démonstration, code VIGNE).
- **Brancher un vrai temps réel** : remplacer `EveningClock.svelte`, qui applique aujourd'hui les gestes simulés. Les écrans ne lisent que `eveningState.current`.
- **Fiche partagée** : `components/tasting/*Step.svelte` reçoit un `NoteEditor`, celui du solo ou celui de la soirée.
- **Écrans** : `/soiree` affiche la salle, la table, la révélation ou le bilan selon l'état ; `/soiree/robe` à `/soiree/paris` pour déguster ; `/soiree/rejoindre` et `/soiree/organiser`.

## Décisions prises en route

- La fiche garde son fond clair en soirée : une robe se juge au-dessus d'une nappe blanche. Tout le reste est noir.
- L'hôte simulé attend toujours la réponse de la personne : on ne lui retire jamais sa fiche des mains.
- Le classement ne bouge que lorsqu'il est à l'écran ; la révélation ne se joue qu'une fois.
- Les capsules gagnées s'affichent à la sortie de la soirée, pour ne pas couvrir le podium.
- « Première soirée » se gagne en une fois ; « Fin nez » a trois paliers : 1, 3 puis 8 cépages dominants trouvés.
- Un pari dont la réponse est inconnue n'est pas proposé, et l'hôte en est averti pendant la préparation.
