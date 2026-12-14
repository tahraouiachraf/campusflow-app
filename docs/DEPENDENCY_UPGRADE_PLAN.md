# Phase 15.3 — Plan de mise à niveau des dépendances

**Mis à jour : 14 décembre 2026.** Aucun déploiement, build natif, commit ou push dans cette phase.

## Politique de mise à niveau

1. Privilégier les correctifs et versions compatibles avec les ranges Expo SDK 54 / React Native 0.81.5.
2. Ne pas lancer `npm audit fix --force`, ne pas migrer Expo/RN majeurs, ne pas rétrograder les modules natifs de manière globale.
3. Toute dérogation temporaire à une plage semver transitive doit être isolée, justifiée et validée par typecheck, tests, Expo Doctor, exports Android/iOS et essais de régression du chemin concerné.
4. Réévaluer le rapport après chaque mise à jour de patch Expo/RN; comparer le lockfile et le bundle avec un export de référence conservé.

## État et actions

| Priorité | Dépendance | Situation | Prochaine action sûre | Statut |
|---|---|---|---|---|
| P1 | PostCSS | Corrigé en 8.5.23, override majeur 8 conservé; exports Android/iOS et tests réussis. | Retirer l’override quand la version Expo SDK compatible résout nativement une version corrigée et confirmée. | ✅ Corrigé / surveiller |
| P1 | `image-size` | 1.2.1 vulnérable; correctif identifié en 2.x, Metro demande `^1.0.2`. | Attendre une version Metro/Expo compatible. Sinon prototype isolé de `image-size@2.0.4`, puis tests de décodage des assets PNG/JPEG/WebP/HEIF/JXL et exports. Ne pas forcer sans résultat. | ⏳ Ouvert |
| P1 | `tar` | 7.5.24 vulnérable; Expo CLI 54 demande `^7.5.2`; correctifs du registre en 8.x. | Attendre une mise à jour Expo CLI/SKD compatible. Toute expérience tar 8 doit rester dans une branche d’essai et couvrir le démarrage CLI, install, export et EAS config. | ⏳ Ouvert |
| P2 | Expo SDK et CLI | Plusieurs avis modérés; le fix npm suggère Expo 58 (majeur). | Étudier la migration Expo officiellement supportée comme projet distinct, après publication 0.1.x; ne pas l’inclure à cette phase. | ⏳ Ouvert |
| P2 | React Native / codegen / Babel | Avis modérés; le fix npm suggère RN 0.89 (majeur). | Étudier avec la matrice de compatibilité Expo, les versions React/Hermes et tests natifs Android/iOS. | ⏳ Ouvert |
| P2 | `react-native-svg` / `css-select` / `css-what` | RN SVG 15.12.1 → css-select 5.2.2 → css-what 6.2.2; l’audit propose un downgrade majeur du module SVG. | Ne pas rétrograder. Suivre une mise à jour upstream et tester les pictogrammes/dégradés SVG sur les deux plateformes. | ⏳ Ouvert |
| P2 | `glob`, `minimatch`, `rimraf`, outils Jest | Avis modérés transitifs, correctifs groupés avec migrations Expo/RN majeures. | Remettre à niveau via le propriétaire amont, sans overrides globaux non testés. | ⏳ Ouvert |

## Seuil de sortie

La phase dépendances ne suffit pas à autoriser la production tant qu’un audit compatible ne montre pas de risque haut non accepté et que les P0 de signature Android et d’isolation backend restent ouverts. Revoir ce plan sur un lockfile propre, après avoir archivé les rapports `npm audit --json`, `npm ls --all` et les tailles d’exports de référence.
