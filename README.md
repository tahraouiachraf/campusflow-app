# CampusFlow Mobile

Application scolaire mobile React Native construite avec Expo SDK 54 et TypeScript strict. Le projet partage les API avec CampusFlow et cible les parents et les élèves sur Android et iOS.

## Prérequis

- Node.js compatible avec Expo SDK 54 et npm.
- Android Studio et un Android SDK pour l’émulateur ou le build Android local.
- macOS avec Xcode pour compiler et lancer la cible iOS localement. EAS Build peut compiler iOS dans le cloud.
- EAS CLI uniquement pour les builds et soumissions EAS.

## Installation et lancement

```sh
npm ci
npm start
```

`npm start` démarre Expo Go. Les raccourcis `npm run android` et `npm run ios` démarrent Expo Go sur la plateforme correspondante.

Pour les modules natifs ou un development client :

```sh
npm run android:dev
npm run ios:dev
npm run start:dev-client
```

Les commandes natives iOS nécessitent macOS et Xcode. L’application permet de définir l’adresse de l’établissement dans l’écran « Adresse de l’application »; l’adresse par défaut est déclarée dans `src/config/app.ts`. Les requêtes mobiles utilisent le préfixe API `/api/v1`.

## Scripts et vérifications

```sh
npm run typecheck
npx tsc --noEmit --noUnusedLocals --noUnusedParameters
npx expo install --check
npx expo-doctor
```

Le seul script de test déclaré dans `package.json` est `typecheck`. Aucun runner de tests unitaires, d’intégration ou E2E, et aucun script ESLint ne sont actuellement configurés. Vérifier le rendu et les parcours sur Android et iOS reste nécessaire en complément des contrôles statiques.

## Builds EAS

Profils disponibles dans `eas.json` : `development`, `preview` et `production`.

```sh
eas build --profile development --platform android
eas build --profile preview --platform all
eas build --profile production --platform all
```

Les identifiants iOS/Android et l’identifiant de projet EAS sont dans `app.json`; les certificats et clés de signature de publication sont gérés séparément dans EAS. Ne pas committer de clés privées ou de fichiers de signature.

Le dépôt contient des fichiers natifs Android suivis par Git. Expo Doctor signale que certains champs de `app.json` ne sont pas automatiquement synchronisés vers les dossiers natifs; revoir `docs/RELEASE_CHECKLIST.md` avant une publication ou une opération Prebuild.

## Architecture

```text
src/
  app/                 composition racine et shell mobile
  components/          navigation, layout, états vides, skeletons et éléments partagés
  config/              options d’application et clés de stockage
  features/            auth, onboarding, home, students, school, finance, reports, profile, menu
  i18n/                provider de langue et dictionnaires fr/en
  navigation/          synchronisation de la destination active
  services/            client HTTP et génération/partage PDF
  shared/              types, composants, hooks et utilitaires partagés
  theme/               tokens de couleurs, typographie, espacements et arrondis
```

`index.ts` enregistre `src/MobileApp.tsx`, qui réexporte le shell sous `src/app`. Les écrans actifs vivent dans leurs modules `features`. `src/api.ts`, `src/types.ts`, `src/utils.ts`, `src/i18n.tsx` et `src/theme.ts` servent de façades partagées historiques. Les éléments communs restent dans `src/components` et `src/shared`.

## Thèmes, langues et fonctionnalités

- Le thème clair/sombre et les tokens visuels sont centralisés dans `src/theme/` et `src/theme.ts`.
- Le provider de langue persiste la préférence FR/EN dans AsyncStorage; les chaînes traduites sont dans `src/i18n/translations/`.
- Les fonctionnalités mobiles activables sont configurées dans `src/config/app.ts`. Les fonctionnalités temporairement désactivées restent documentées et leur code n’est pas supprimé.
- Les icônes, le splash screen et les illustrations d’onboarding sont des assets locaux sous `assets/`.

## Documentation

- Architecture : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Design System : [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- Suivi : [docs/TASKS.md](docs/TASKS.md) et [docs/PLAN-ACTION.md](docs/PLAN-ACTION.md)
- Audit : [docs/AUDIT_REPORT.md](docs/AUDIT_REPORT.md)
- Nettoyage : [docs/CLEANUP_REPORT.md](docs/CLEANUP_REPORT.md)
- Publication : [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md)

