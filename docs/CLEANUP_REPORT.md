# CampusFlow — rapport de nettoyage technique

Date : 2026-12-08  
Branche : `refactor/project-cleanup`

## Résumé

Le nettoyage est effectué sans changement de design, d’API, de règles métier, d’autorisations, d’identifiants de publication ou de fonctions mobiles. Le dépôt était déjà structuré par fonctionnalités; seules les façades sans consommateur et un composant visuel obsolète confirmé ont été retirés. Les modifications locales indexées avant l’intervention ont été conservées.

## Mesures avant / après

Mesures prises dans le dépôt avant et après le nettoyage. Les fichiers source sont les `.ts`/`.tsx` sous `src`; les dossiers source excluent le dossier `src` lui-même. Le total de fichiers exclut `node_modules`, `.git`, `.expo`, `dist`, `android` et `ios`.

| Indicateur | Avant | Après |
|---|---:|---:|
| Fichiers source TS/TSX | 95 | 84 |
| Fichiers du projet hors dépendances, caches, builds et natifs | 115 | 104 |
| Dossiers sous `src` | 46 | 45 |
| Déclarations de composants exportées (motif `export function/const` en majuscule) | 60 | 59 |
| Dépendances runtime | 17 | 17 |
| DevDependencies | 2 | 2 |
| Assets | 5 | 5 |
| Taille totale des assets | 5 238 905 octets | 5 238 905 octets |
| Lignes physiques TS/TSX | 6 724 | 6 653 |
| Erreurs `tsc --noEmit` | 0 | 0 |
| Diagnostics `noUnusedLocals/noUnusedParameters` | 48 | 0 |
| Alertes Expo Doctor | 2 | 2 |

Le comptage des composants correspond aux déclarations exportées reconnues par le motif indiqué; les composants internes non exportés ne sont pas comptés séparément.

## Changements réalisés

- Suppression de dix wrappers `src/screens/*.tsx` qui ne faisaient que réexporter les écrans `src/features`. Recherche effectuée dans le code d’entrée, les alias TypeScript, les imports statiques/dynamiques et les routes Expo : aucun consommateur interne n’a été trouvé. Le dossier `src/screens` devenu vide a aussi été retiré.
- Suppression de `src/components/SchoolHeroIllustration.tsx`, composant non référencé. Les illustrations actives du login et de l’onboarding restent en place.
- Nettoyage d’imports/types/variables morts dans `src/app/MobileApp.tsx`, `src/features/finance/screens/FinanceScreen.tsx`, `src/features/onboarding/components/OnboardingIllustration.tsx`, `src/features/profile/screens/ProfileScreen.tsx`, `src/features/reports/screens/ReportsScreen.tsx`, `src/features/school/screens/SchoolScreen.tsx`, `src/features/students/components/StudentSearchBar.tsx`, `src/theme.ts`, `src/theme/tokens.ts` et `src/types.ts`.
- Amélioration de `.gitignore` pour les caches/builds natifs, logs et fichiers de session IDE sans ignorer les projets natifs eux-mêmes.
- Suppression de l’export Expo `dist` daté du 2026-12-03 : sortie compilée ignorée par Git, non source, reproductible et composée de 23 fichiers/8 298 233 octets. Le dossier peut être recréé par un nouvel export.
- README actualisé avec les scripts présents, prérequis, configuration, architecture, langues, thèmes et commandes EAS.
- Documentation d’architecture, suivi des tâches et plan d’action mis à jour.

## Éléments conservés

- Les 29 fichiers déjà modifiés ou ajoutés dans l’index Git au début du travail; aucune commande de reset/clean/stash n’a été utilisée. Les changements du nettoyage restent visibles séparément dans le statut Git.
- Tous les écrans actifs de `src/features`, y compris Notes et résultats qui sont masqués par `MOBILE_FEATURES.grades = false`.
- Les cinq assets : icône d’application, wordmark et trois illustrations d’onboarding. Le wordmark n’est pas référencé à l’exécution, mais reste conservé comme asset de marque.
- Les 17 dépendances runtime et deux dépendances de développement. Chaque dépendance est utilisée dans le code, dans un plugin/script Expo/EAS ou requise comme peer dependency (notamment `expo-font` par `@expo/vector-icons`). `npx expo install --check` confirme les versions SDK.
- Les dossiers natifs et identifiants Android/iOS/EAS, les configurations Expo, les API, services, feature flags, palettes, animations et contenus multilingues.
- Le dictionnaire français est volontairement vide : les textes français servent de clés et `t('fr', value)` retourne la valeur source. Les traductions dynamiques n’ont donc pas été retirées.

Aucun fichier déplacé, aucune dépendance supprimée, aucun asset supprimé et aucune mutualisation de composants supplémentaires n’étaient justifiés par l’audit. Le cache `.expo` et les caches Gradle restent locaux pour préserver l’environnement de développement.

## Vérifications

- `npm run typecheck` : réussi.
- `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` : réussi après nettoyage; aucun diagnostic.
- `npx expo install --check` : réussi, dépendances Expo alignées.
- `npx expo-doctor` : 16/18 contrôles réussis. Les deux alertes portent sur `android.usesCleartextTraffic` non reconnu par le schéma Expo et sur la présence de dossiers natifs empêchant la synchronisation automatique de certains champs app.json. Les dossiers/configurations natifs ont été conservés; aucune correction risquée par Prebuild n’a été appliquée.
- `git diff --check` : réussi après les dernières modifications; Git affiche seulement des avertissements de conversion LF/CRLF selon la configuration Windows.
- Exports JavaScript Expo Android et iOS via `npx expo export --platform <platform> --no-bytecode` : réussis après nettoyage, 1,011 modules chacun. Ces exports valident le bundling Metro; ils ne remplacent pas une compilation native Gradle/Xcode/EAS.
- Le dépôt ne déclare pas de tests unitaires, d’intégration, E2E ou de lint. ADB n’est pas disponible ici; aucune revue visuelle ou interaction appareil n’est revendiquée.

## Risques et suites

1. Résoudre les deux alertes Expo Doctor dans un changement de configuration distinct, après comparaison et validation des projets natifs Android/iOS.
2. Lancer les exports Android et iOS, puis effectuer les parcours de connexion, navigation, changements d’élève, finance, planning, langues, thèmes et Skeletons sur appareils/simulateurs.
3. Ajouter ultérieurement une suite de tests automatisés et un linter; ils ne sont pas présents dans le projet actuel.

## Arborescence source après nettoyage

```text
src/
  app/
  components/
  config/
  features/
    auth/
    finance/
    home/
    menu/
    onboarding/
    profile/
    reports/
    school/
    students/
  i18n/
  navigation/
  services/
    http/
  shared/
    components/
    hooks/
    types/
    utils/
  theme/
```
