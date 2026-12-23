# Comptes de démonstration SYSDE

## Identifiants de connexion

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| FS — Formateur de saignée | `fs@dev.com` | `SysdeFS2026!` |
| MO — Moniteur | `mo@dev.com` | `SysdeMO2026!` |
| CF — Contrôleur de saignée | `cf@dev.com` | `SysdeCF2026!` |
| CO — Contrôleur ordinaire | `co@dev.com` | `SysdeCO2026!` |
| CS — Chef secteur | `cs@dev.com` | `SysdeCS2026!` |
| ES — Équipe spéciale | `es@dev.com` | `SysdeES2026!` |
| Administrateur | `admin@dev.com` | `SysdeAdmin2026!` |

Les mots de passe sont sensibles à la casse.

## Droits — Formation à la saignée

| Activité | FS | MO | CF | Administrateur |
|---|---|---|---|---|
| Formation initiale | Oui | Non | Oui | Oui |
| Perfectionnement in situ | Non | Oui | Oui | Oui |
| Suivi post-perfectionnement | Non | Non | Oui | Oui |
| Recyclage des saigneurs | Non | Non | Oui | Oui |

CO, CS et ES n’ont accès à aucun module de formation.

## Droits — Visite de plantation

| Activité | MO | CO | CS | ES | Administrateur |
|---|---|---|---|---|---|
| Visite de plantation | Oui | Oui | Oui | Non | Oui |
| Visite d’intervention | Non | Non | Non | Oui | Oui |
| Visite de conformité | Non | Oui | Non | Non | Oui |
| Découverte du verger | Oui | Non | Non | Non | Oui |

FS et CF n’ont accès à aucun module de cette famille. Le contrôleur ordinaire
(CO) et le contrôleur de saignée (CF) sont deux rôles distincts.

Le module d’intervention est visible pour ES et l’administrateur, mais son
contenu reste à développer. Le formulaire du rapport de conformité reste
également à compléter. Cette étape concerne les droits par activité ; les
affectations territoriales et les règles de superficie restent à intégrer
avec les données réelles des plantations.

## Fonctionnement

- Se connecter avec l’identifiant et le mot de passe du rôle souhaité.
- Les familles et modules de formation et de plantation visibles et accessibles dépendent du compte connecté, y compris lors d’un accès direct.
- Pour changer de compte, ouvrir **Paramètre → Se déconnecter**.
- La session reste en mémoire : un redémarrage de l’application demande une nouvelle connexion.
- La rencontre technique est masquée et inaccessible pour le formateur de saignée (FS), le contrôleur de saignée (CF), le contrôleur ordinaire (CO) et l’équipe spéciale (ES). Le moniteur (MO) n’y voit que le groupe de vulgarisation, et le chef secteur (CS) tous les formats sauf celui-ci ; l’administrateur a accès aux quatre formats. La carte reste accessible aux comptes connectés.

Ces comptes sont locaux et destinés à la démonstration. Ils sont définis dans
[`src/data/demo-accounts.ts`](src/data/demo-accounts.ts), sans authentification serveur.
