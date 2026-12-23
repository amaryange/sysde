# Règles métier à finaliser

## Accès à une visite de plantation

Avant d'ouvrir la fiche d'une plantation, l'application devra :

1. obtenir la position GPS actuelle de l'agent ;
2. récupérer le périmètre géographique de la plantation ;
3. vérifier que la position se trouve dans ce périmètre, en tenant compte de la précision GPS ;
4. ouvrir la fiche uniquement si l'agent est dans la zone ;
5. sinon, afficher une erreur et rester sur la liste.

Le prototype utilise actuellement `src/lib/visit-access.ts`. Les plantations
`plantation-blonde` et `plantation-dylan-dab` sont simulées comme accessibles ;
toutes les autres simulent une position hors zone.

## Accès au rapport

Le rapport d'une visite ne doit être accessible qu'après validation de la
visite. Le prototype considère temporairement qu'une visite à 100 % est
validée. La future donnée serveur devra fournir un statut explicite, par
exemple `validated` ou `validatedAt`, qui remplacera ce calcul.

## Contrôle post-perfectionnement

Parcours : choix du moniteur → **Saigneurs** (liste de présence) → **Rapport**
(choix d'un saigneur présent, puis 3 étapes : appréciations du moniteur reçues
au perfectionnement in situ, appréciations du contrôleur sur les mêmes
critères, comparaison côte à côte).

À confirmer :

- **Présence** : le prototype tient une feuille sur un seul jour, sans
  vérification GPS. Faut-il, comme pour l'in situ, exiger que l'agent soit à
  moins de 250 m de la plantation, et sur quelle date ?
- **Appréciations du moniteur** : lues dans l'évaluation in situ du moniteur
  (`inSituSessionId`). Tant qu'elle n'est pas saisie sur l'appareil, des
  appréciations de démonstration sont affichées (`src/data/post-control.ts`).
