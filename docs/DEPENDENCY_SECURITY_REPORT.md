# Phase 15.3 — Audit et remédiation des dépendances

**Date :** 14 décembre 2026  
**Projet :** application mobile CampusFlow, Expo SDK 54 / React Native 0.81.5  
**Périmètre :** npm lockfile et dépendances mobiles uniquement. Aucun changement backend, API, code métier, rôles, permissions, feature flags ou configuration native.

## Résumé exécutif

| Mesure | Avant | Après |
|---|---:|---:|
| `npm audit` — nœuds de packages vulnérables | 25 | 23 |
| Sévérité critique | 0 | 0 |
| Sévérité haute | 3 | 2 |
| Sévérité modérée | 22 | 21 |
| Sévérité faible | 0 | 0 |
| Avis GHSA/CVE uniques après correctif | non conservé dans la sortie initiale | 31 |

Le delta correspond au paquet PostCSS vulnérable retiré du graphe : `postcss` passe de 8.4.49 à 8.5.23 via un override limité à la majeure 8. L’audit actuel du graphe complet et `npm audit --omit=dev` donnent les mêmes nombres; cela décrit la classification du lockfile npm et ne signifie pas que tous les outils Expo/Metro sont embarqués dans l’application. Les exports Metro Android/iOS ont chacun produit un bundle applicatif sans PostCSS.

## Correctif appliqué

- `postcss`: 8.4.49 → 8.5.23, verrouillé par `overrides` dans `package.json` et `package-lock.json`.
- La version 8.5.23 corrige les avis PostCSS en cours dans le registre, dont le correctif incomplet du chargement `sourceMappingURL` (GHSA-fxqj-rqcc-2cmp). La branche reste en majeure 8.
- La plage Expo déclarée est `~8.4.32`; l’override franchit la borne mineure mais pas la majeure. Validation d’intégration effectuée par typecheck, 13 suites automatisées et exports Metro réussis.
- Aucune dépendance applicative directe nouvelle et aucune migration native.

## Risques résiduels npm audit

### Hauts — 2 nœuds

| Paquet/version | Chaîne | Avis / exposition | Décision |
|---|---|---|---|
| `image-size@1.2.1` | `expo → @expo/metro → metro` | Deux avis hauts portent sur des boucles infinies au décodage de certains formats d’image. Le correctif est en 2.x; Metro 0.83.3 déclare `image-size ^1.0.2`. | Pas d’override majeur non validé. Le paquet intervient au bundling des assets, et n’est pas dans le bundle JS applicatif. Traiter lors d’une mise à jour compatible Metro/Expo ou valider séparément un override majeur avec tests d’assets dédiés. |
| `tar@7.5.24` | `expo → @expo/cli` | Avis hauts de la famille node-tar. Expo CLI 54 déclare `tar ^7.5.2`; les versions corrigées identifiées par npm sont en 8.x. | Pas de forçage de majeure dans une dépendance centrale du CLI. Suivre le correctif Expo CLI/SDK ou planifier une validation isolée de tar 8. |

### Modérés — 21 nœuds

Les nœuds restants concernent le graphe Expo SDK 54 / React Native 0.81.5 : `@expo/cli`, `@expo/fingerprint`, `@expo/metro-config`, `@jest/transform`, `@react-native/babel-plugin-codegen`, `@react-native/babel-preset`, `@react-native/codegen`, `@react-native/community-cli-plugin`, `@react-native/dev-middleware`, `babel-jest`, `babel-plugin-istanbul`, `babel-preset-expo`, `chromium-edge-launcher`, `css-select`, `css-what`, `expo`, `glob`, `minimatch`, `react-native`, `react-native-svg`, `rimraf`, `test-exclude` (21 nœuds comptés par npm; certaines dépendances et certains avis se recouvrent).

Les correctifs automatiques proposés par l’audit principal nécessitent Expo 58 ou React Native 0.89 (migrations majeures), ou un downgrade majeur de `react-native-svg` vers 10.0.0. `css-what` 6.2.2 reste contraint par `css-select` 5.x utilisé par `react-native-svg` 15.12.1. Aucun changement forcé n’a été appliqué. Plan détaillé : [`DEPENDENCY_UPGRADE_PLAN.md`](DEPENDENCY_UPGRADE_PLAN.md).

## Compatibilité et validation du correctif

- `npm run typecheck` : réussi.
- 13 suites `test:*` : réussies, dont Homework (81 assertions), API client, Auth, Navigation, Home, School, Finance, Messages, Profile, Feedback, Contrast et i18n.
- `npx expo install --check` : dépendances à jour.
- `npx expo-doctor` : 17/18. L’unique avertissement est préexistant : `android/` et `ios/` coexistent avec des champs natifs dans `app.json`; EAS ne synchronise pas ces champs vers les dossiers natifs. Aucun prebuild n’a été lancé.
- `npx expo export --platform android` : réussi, 1 027 modules, bundle Hermes 3.19 MB, 23 assets.
- `npx expo export --platform ios` : réussi, 1 027 modules, bundle Hermes 3.17 MB, 23 assets.
- `git diff --check` : réussi.
- `git diff --cached --check` : échec sur 5 lignes avec espaces de fin dans des documents déjà staged avant cette phase : `docs/ANDROID_SIGNING_VALIDATION.md`, `docs/FINAL_PROJECT_STATUS.md` (2), `docs/NATIVE_CONFIGURATION_REPORT.md`, `docs/PRODUCTION_READINESS_REPORT.md`. Ces modifications existantes n’ont pas été retouchées afin de préserver l’index.
- Comparaison de taille avant/après : aucun export de référence archivé avant le correctif. Les tailles post-correctif sont consignées ci-dessus; aucune variation n’est revendiquée.
- Les sorties d’exports sont dans un dossier temporaire local et ne constituent pas un AAB/IPA.

## Sécurité et publication

Le code applicatif, les configurations de fonctionnalités (dont exercices/devoirs et notes), les API, les rôles et les permissions n’ont pas été modifiés pendant cette phase. Seuls `package.json` et `package-lock.json` ont reçu le correctif PostCSS. Aucun secret n’a été consulté ou journalisé.

La publication reste **NO GO** : deux vulnérabilités hautes et 21 modérées subsistent; les blocages P0 antérieurs restent ouverts (preuve de signature AAB et validation d’isolation backend en environnement contrôlé). Les limites d’accès staff/mobile restent P1 à arbitrer/documenter selon `SECURITY_AUDIT.md`. Aucune compilation native, connexion de production, migration backend, build cloud, commit, push ou déploiement n’a été effectué.

## Fichiers touchés pendant la phase

- `package.json`
- `package-lock.json`
- `docs/DEPENDENCY_SECURITY_REPORT.md` (ce rapport)
- `docs/DEPENDENCY_UPGRADE_PLAN.md`
- `TASKS.md`
- `docs/TASKS.md`
- `docs/PLAN-ACTION.md`
- `docs/SECURITY_AUDIT.md`

Les modifications Git déjà présentes avant la phase restent conservées et non staged par cette intervention.
