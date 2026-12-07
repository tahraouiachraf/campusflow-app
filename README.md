# CampusFlow Mobile

Application mobile scolaire React Native avec Expo SDK 54 et TypeScript strict.

## Prérequis
- Node.js compatible avec Expo SDK 54.
- npm.
- Android Studio/SDK pour Android; macOS avec Xcode pour iOS natif.

## Installation
npm ci

## Lancement Expo Go
npm start
npm run android
npm run ios

## Développement natif
npm run android:dev
npm run ios:dev
npm run start:dev-client

## Vérifications
npm run typecheck
npx expo config --type public
npx expo-doctor

Le projet ne déclare actuellement pas de script de tests unitaires, d’intégration, E2E ou ESLint. L’absence d’erreurs TypeScript ne constitue pas une couverture fonctionnelle complète.

## Builds EAS
eas build --profile development --platform android
eas build --profile preview --platform all
eas build --profile production --platform all

Les certificats de production doivent être configurés dans EAS; une signature de debug n’est pas adaptée à la publication.

## Architecture et suivi
- Architecture : docs/ARCHITECTURE.md
- Design System : docs/DESIGN_SYSTEM.md
- Tâches : docs/TASKS.md
- Audit : docs/AUDIT_REPORT.md
- Préparation stores : docs/RELEASE_CHECKLIST.md

