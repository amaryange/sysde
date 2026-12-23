# Test GPS sur l’émulateur Android

Le perfectionnement in situ et la visite de conformité vérifient la position de l’agent quand il touche une session : il doit se trouver à moins de **250 m** de la plantation, précision GPS comprise.

## Points de démonstration

| Plantation | Section · village | Position (lat, long) | In situ | Conformité |
|---|---|---|---|---|
| PLANTATION BLONDE | SECTION-MODELIS-01 · Modélis | `5.35, -4.09` | oui | oui |
| PLANTATION KOFFI NDRI | SECTION-KOUASSIKRO-02 · Kouassikro | `5.36, -4.10` | oui | oui |
| PLANTATION DYLAN DAB | SECTION-MODELIS-01 · Modélis | `5.354, -4.094` | — | oui |
| PLANTATION AMANI YAO | SECTION-KOUASSIKRO-02 · Kouassikro | `5.364, -4.104` | — | oui |

Ces points sont définis dans `src/data/in-situ.ts` et `src/data/conformity.ts`.

## Envoyer une position

L’app n’accepte qu’une position reçue il y a moins de **30 secondes** : lancer la commande juste avant de toucher la session.

```sh
# PLANTATION BLONDE
adb shell cmd location providers set-test-provider-location gps --location 5.35,-4.09 --accuracy 5

# PLANTATION KOFFI NDRI
adb shell cmd location providers set-test-provider-location gps --location 5.36,-4.10 --accuracy 5

# PLANTATION DYLAN DAB
adb shell cmd location providers set-test-provider-location gps --location 5.354,-4.094 --accuracy 5

# PLANTATION AMANI YAO
adb shell cmd location providers set-test-provider-location gps --location 5.364,-4.104 --accuracy 5
```

## Initialiser le fournisseur de test

Après un redémarrage de l’émulateur, la commande ci-dessus échoue (`not allowed to perform MOCK_LOCATION` ou fournisseur `gps` inexistant). L’initialiser une fois :

```sh
adb shell appops set 2000 android:mock_location allow
adb shell cmd location providers add-test-provider gps
adb shell cmd location providers set-test-provider-enabled gps true
```

Si `add-test-provider` répond que le fournisseur existe déjà, passer à la commande suivante.

Autre méthode, sans fournisseur de test (longitude en premier) :

```sh
adb shell cmd location providers remove-test-provider gps
adb emu geo fix -4.09 5.35
```

## Revenir au GPS normal

```sh
adb shell cmd location providers remove-test-provider gps
adb shell appops set 2000 android:mock_location default
```

Ces coordonnées sont uniquement des données de démonstration. Les coordonnées réelles des plantations restent à fournir.
