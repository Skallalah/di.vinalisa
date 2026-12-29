# Pages à faire défiler, vinification en coupe

Demande : intégrer les infographies de Boire et Fun Facts comme celles d'Apprendre et Déguster ; une définition par page qui défile, l'encadré brun à sa place, la remarque au sourire en gris clair, la carte de France à la taille des autres dessins ; une vinification qui fait comprendre le procédé ; plus de « Retour sur les bouteilles goûtées » ; de meilleures images de cépages.

## Choix
- **Une page = une idée.** `Pages.svelte` aimante le défilement (`scroll-snap`) et montre où l'on est par une barre et des ronds (`StepDots.svelte`, le même repère dans toute l'appli), à droite. Une page plus haute que l'écran défile librement.
- **Définition** : dessin à gauche, mot à droite, encadré brun dans la moitié basse. Mêmes places pour les six mots, comme sur les infographies.
- **« Définir un vin »** : les deux boutons disparaissent. Chaque partie d'Apprendre est un grand titre qui s'ouvre sur ses fiches, et le reste au retour.
- **Vinification** : une scène en coupe reste en haut, le texte de l'étape change dessous. Les trois couleurs ont sept étapes : en changer garde l'étape, pour comparer ce que deviennent les peaux.
- **Fun Facts** : une anecdote par page, sans carte beige, en blanc sur la terre cuite.
- **Trouver une bouteille** : une gamme de prix par page, la bouteille posée sur le brun, sans carte blanche.

## Écarté
- Une vidéo ou une animation qui se joue seule : on ne la lit pas à son rythme.
- Un schéma où tout est visible d'un coup : c'est l'infographie, illisible sur un téléphone.
