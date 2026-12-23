# Welcome to your Expo app 👋

## Comptes de démonstration — Formation et plantation

| Rôle | Identifiant | Mot de passe | Modules autorisés |
|---|---|---|---|
| Formateur de saignée (FS) | `fs@dev.com` | `SysdeFS2026!` | Formation initiale |
| Moniteur (MO) | `mo@dev.com` | `SysdeMO2026!` | Perfectionnement in situ, visite de plantation, découverte du verger |
| Contrôleur de saignée (CF) | `cf@dev.com` | `SysdeCF2026!` | Les quatre modules de formation |
| Contrôleur ordinaire (CO) | `co@dev.com` | `SysdeCO2026!` | Visite de plantation, visite de conformité |
| Chef secteur (CS) | `cs@dev.com` | `SysdeCS2026!` | Visite de plantation |
| Équipe spéciale (ES) | `es@dev.com` | `SysdeES2026!` | Visite d’intervention (contenu à développer) |
| Administrateur | `admin@dev.com` | `SysdeAdmin2026!` | Tous les modules |

Le texte des pages 2–3 du cahier des charges accorde aussi le perfectionnement
in situ au CF, même si le tableau récapitulatif ne cite que le MO.

Les familles d’activités, leurs menus et les tâches de formation et de plantation
de l’accueil sont filtrés par rôle. Les écrans de ces deux familles vérifient
aussi les droits lors d’un accès direct, y compris les pages communes à la
formation initiale et au recyclage et les pages de contrôle et de relevé GPS.
Le profil correspond au compte connecté. La déconnexion retire les écrans
authentifiés de l’historique de navigation.

Les droits couvrent « Formation à la saignée » et « Visite de plantation ».
Le CO est distinct du CF ; FS et CF n’ont pas accès à la famille plantation,
et CO, CS et ES n’ont pas accès aux formations. Voir [user.md](user.md) pour
les matrices complètes. Les affectations territoriales et les règles de
superficie restent à intégrer avec les données réelles. Le module
d’intervention et le formulaire du rapport de conformité restent à développer.
La rencontre technique est retirée au FS, au CF, au CO et à l’ES, et limitée au groupe de vulgarisation pour le MO ; le CS a tous les formats sauf celui-ci ; la carte conserve son fonctionnement actuel.
Les comptes sont locaux, les mots de passe figurent dans le prototype et la
session reste en mémoire : un redémarrage de l’application demande une nouvelle
connexion. Ce mécanisme de démonstration devra être remplacé par une
authentification serveur et des contrôles d’autorisation côté serveur avant
une mise en production. Les données métier conservent leur stockage en mémoire.

Vérification des comptes et des droits (Node.js 22.18+ ou 24+) : `npm run test:auth`.

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

Pour vérifier le parcours GPS du perfectionnement in situ sur l’émulateur Android, voir [le guide de test GPS](docs/test-gps.md).

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow Expo's tutorial for building Android and iOS applications.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
