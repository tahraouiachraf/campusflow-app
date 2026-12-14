# Rapport de nettoyage du projet mobile — 14 décembre 2026

## Périmètre et garde-fous

Nettoyage du dépôt Expo/React Native `C:\NDev\Projets\reactnative\manahij-app`, limité aux références prouvées comme inutilisées. Le point d’entrée `index.ts`, les API, les écrans actifs, les permissions, les feature flags, l’identité verte CampusFlow, les identifiants/signatures et les dossiers natifs Android/iOS ont été conservés. Aucun paquet n’a été ajouté ou retiré. Aucun commit, push, build EAS, prebuild ou déploiement n’a été effectué.

Les modifications Git préexistantes étaient déjà indexées. L’index n’a pas été réinitialisé et les changements de cette intervention sont restés dans l’arbre de travail, sans staging.

## Nettoyage effectué

- Suppression de **17 anciennes ressources d’icônes Expo** `ic_launcher*` des mipmaps Android (2 XML et 15 WebP), remplacées et non référencées par le manifeste actif. Les ressources `campusflow_launcher*`, `campusflow_brand_foreground.xml`, le splash et son arrière-plan sont conservés. Gain disque vérifié depuis les blobs de l’index avant nettoyage : **394 596 octets**.
- Suppression de **8 modules TypeScript sans consommateur** : `App.tsx` (l’entrée déclarée du package est `index.ts`), les anciens index Auth/Onboarding, `MonthlyFinanceGrid.tsx`, l’ancien `FinanceScreen.tsx`, l’index et l’écran Reports non routés, `navigation/activeTab.ts` et `navigationLabels.ts`. L’écran `StudentFinanceScreen` et le calcul partagé `finance.ts` sont conservés.
- Réduction de la redondance dans `MobileApp.tsx` : suppression du mapping `Tab` non requis et condition de profil fondée directement sur la route déjà utilisée par le contrôleur de navigation. Le type devenu inutilisé a été retiré de `src/types.ts`. L’export Finance ne conserve que l’écran actif; le barrel utilitaire n’exporte plus les libellés de navigation orphelins.
- Suppression totale mesurée : **26 fichiers, 422 994 octets** selon les blobs présents dans l’index avant ce nettoyage. Les ressources `assets/` n’ont pas été supprimées ou recompressées : les trois illustrations onboarding et les ressources de marque sont encore référencées ou conservées comme sources officielles. Aucun exécutable d’optimisation d’image n’était disponible; les images n’ont donc pas été altérées.

## Mesures avant / après

| Mesure | Avant | Après | Écart |
|---|---:|---:|---:|
| Fichiers suivis présents | 232 | 206 | −26 |
| Fichiers dans `src/` | 121 | 113 | −8 |
| Octets des fichiers retirés | — | 422 994 | −422 994 |
| Ressources `assets/` | 7 / 3 356 661 octets | 7 / 3 356 661 octets | 0 |
| Export Android total (25 fichiers) | 10 371 298 octets | 10 366 259 octets | −5 039 |
| Bundle Hermes Android | 3 187 062 octets | 3 182 023 octets | −5 039 |
| Export iOS total (25 fichiers) | 10 358 865 octets | 10 353 833 octets | −5 032 |
| Bundle Hermes iOS | 3 174 637 octets | 3 169 605 octets | −5 032 |

Les exports avant/après ont été produits localement avec `npx expo export --platform <platform> --output-dir <dossier temporaire> --clear`; les changements d’assets de marque déjà présents dans l’index étaient donc identiques pour les deux mesures. Ces chiffres mesurent les exports JS et leurs assets Metro, pas la taille d’un APK/AAB/IPA.

## Principaux fichiers concernés

- Source modifiée : `src/app/MobileApp.tsx`, `src/types.ts`, exports Finance et utilitaires partagés, Header, états communs, tableaux de bord Home, devoirs et écrans scolaires (imports inutilisés, composants morts, callback de reprise déjà raccordé).
- Supprimés : `App.tsx`, index Auth/Onboarding/Reports obsolètes, anciens `FinanceScreen`, `ReportsScreen`, `MonthlyFinanceGrid`, `activeTab.ts`, `navigationLabels.ts`, ainsi que les 17 anciennes ressources Android `ic_launcher*`.
- Documentation : `TASKS.md`, `docs/TASKS.md`, `docs/PLAN-ACTION.md`, `docs/ARCHITECTURE.md`, ce rapport.

## Vérifications

- `npm run typecheck` et `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` : réussis. Imports morts et le composant `HomeworkSummaryCards` sans appel retirés après validation stricte.
- Les **13 suites existantes** (`test:api-client`, `test:server-url`, `test:navigation`, `test:auth`, `test:home`, `test:school`, `test:finance`, `test:messages`, `test:profile`, `test:feedback`, `test:contrast`, `test:i18n`, `test:homework`) : toutes réussies.
- `npx expo install --check` : réussi, dépendances déjà à jour.
- Exports JavaScript Expo Android et iOS : réussis, 1 025 modules bundlés chacun (exports finaux après les suppressions de références inutilisées).
- `git diff --check` et `git diff --cached --check` : aucune erreur d’espace détectée; des avertissements Windows LF/CRLF sur six fichiers texte; aucune erreur de whitespace.
- `npm audit` : **23 avis** (0 critique, 2 élevés, 21 modérés). Les avis élevés touchent `image-size` et `tar`; les autres sont dans l’arbre Expo/React Native et outils. Aucun paquet supprimé pour masquer ces avis.
- `npx expo-doctor` : **17/18**; l’unique alerte est la configuration mixte app.json + dossiers natifs Android/iOS, dont les propriétés ne sont pas synchronisées par EAS sans prebuild/CNG. Aucun prebuild ou changement natif supplémentaire n’a été entrepris.

## Limites et suite

Cette intervention ne valide pas le rendu sur appareil ni la compilation native iOS/Android. Elle n’a pas exécuté de test API authentifié. Le contrôle Expo Doctor et les 23 avis npm restent ouverts, comme documenté dans les rapports de sécurité et de préparation. Le projet est nettoyé au niveau des références et exports JS; cela ne constitue pas une validation de publication.