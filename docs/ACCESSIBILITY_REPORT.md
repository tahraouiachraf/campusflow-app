# Rapport d’accessibilité — CampusFlow

**Date : 14 décembre 2026. Type : revue statique et contrôles automatisés; validation physique non réalisée.** Ce document ne certifie pas la conformité WCAG/EN 301 549 ou l’acceptation App Store.

## Éléments contrôlés dans le code

- Thèmes Light/Dark centralisés et contrastes calculés par `npm run test:contrast`.
- Réduction des animations partagée via `useMotionPreferences`; Shimmer suspendu selon l’état d’activité/mouvement réduit.
- Boutons, formulaires, navigation, erreurs, état vide, modals et BottomSheets sont réutilisés à travers primitives partagées.
- Traductions FR/EN couvertes par `npm run test:i18n`; labels/états contrôlés selon les conventions accessibles utilisées dans le dépôt.
- Zone tactile, retours clavier, Safe Areas, modal dismiss et labels de contrôles constituent des critères de revue statique; ils ne remplacent pas un test avec lecteur d’écran.

## Mesures de contraste automatisées

Seuils appliqués : texte normal 4,5:1; éléments d’interface non textuels 3:1. Ratios observés sur les tokens testés (arrondis à 2 décimales) :

| Thème / paire | Ratio | Seuil | Résultat |
|---|---:|---:|---|
| Light textPrimary / background | 15,33:1 | 4,5:1 | Passe |
| Light textPrimary / surface | 16,03:1 | 4,5:1 | Passe |
| Light textSecondary / background | 7,25:1 | 4,5:1 | Passe |
| Light textSecondary / surface | 7,58:1 | 4,5:1 | Passe |
| Light placeholder / inputBackground | 4,55:1 | 4,5:1 | Passe, marge faible |
| Light primary / surface | 5,99:1 | 3:1 | Passe |
| Light danger / surface | 4,83:1 | 3:1 | Passe |
| Light success / surface | 4,29:1 | 3:1 | Passe pour élément graphique; ne pas employer comme texte normal sans autre fond vérifié |
| Dark textPrimary / background | 17,61:1 | 4,5:1 | Passe |
| Dark textPrimary / surface | 15,79:1 | 4,5:1 | Passe |
| Dark textSecondary / background | 12,41:1 | 4,5:1 | Passe |
| Dark textSecondary / surface | 11,13:1 | 4,5:1 | Passe |
| Dark placeholder / inputBackground | 5,64:1 | 4,5:1 | Passe |
| Dark primary / surface | 7,71:1 | 3:1 | Passe |
| Dark danger / surface | 5,97:1 | 3:1 | Passe |
| Dark success / surface | 9,41:1 | 3:1 | Passe pour élément graphique |

Les paires réellement composites (opacité, gradient, image, overlay) ne sont pas toutes mesurées par le script token. Vérifier sur appareil les surfaces translucides, focus, disabled, badges, illustrations et textes superposés.

## Matrice manuelle à exécuter

- Android TalkBack : connexion, erreur, navigation, sélecteur, devoirs et BottomSheet.
- iOS VoiceOver : mêmes parcours, focus modal, retour et annonces d’erreur.
- Dynamic Type/grande police, zoom écran, clavier ouvert, ordre du focus, contraste élevé système.
- Reduce Motion activé/désactivé et application arrière-plan/reprise.
- Vérifier que les icônes seules exposent un nom, que les contrôles non disponibles ne semblent pas activables et que les erreurs sont annoncées sans déplacement de focus imprévisible.

## Résultat et limites

`npm run test:contrast` et `npm run test:i18n` passent; l’ensemble des tests statiques a réussi avant puis doit être confirmé après la mise à jour des dépendances compatible. Aucun test TalkBack ou VoiceOver n’est revendiqué. Les anomalies de surface translucide et la taille de cible tactile restent à confirmer en terrain. L’absence d’appareil ne permet pas une clôture complète Phase 14.1.

## Phase 15.4 — vérification terrain

Les contrastes automatisés restent PASS, mais TalkBack et VoiceOver n’ont pas été exécutés : aucun appareil Android/AVD, et aucun Xcode/simulateur iOS sur l’hôte Windows. Les cibles tactiles, ordre de lecture réel et grandes tailles de police restent **BLOCKED**, et non conformes par défaut. Matrice et limites : `MOBILE_ACCEPTANCE_TEST_MATRIX.md` et `MOBILE_FUNCTIONAL_ACCEPTANCE_REPORT.md`.

## Contrastes — identité Phase 15.4.0

Les tokens réels Light/Dark ont été mesurés; le tableau complet se trouve dans `docs/BRAND_HARMONIZATION_REPORT.md`. Le script `npm run test:contrast` contrôle les surfaces texte principales, les placeholders et chaque arrêt du bouton vert contre le texte blanc. Le plus faible ratio de texte testé est 4.55:1 (placeholder Light/champ); le plus faible arrêt du bouton est 5.48:1. Cela ne remplace pas la vérification des données dynamiques et des captures sur appareils.
## Mise à jour recette terrain — 14 décembre 2026

Un seul format appareil a été observé : AVD Android 1080×2400 px à 420 dpi (environ 411×914 dp), font scale 1.0. Login Light/Dark et onboarding s’affichent dans Expo Go. Ce constat ne valide pas les tailles de texte agrandies, TalkBack, cibles tactiles au lecteur, Reduce Motion, ni les barres système dans un APK natif. La capture Dark laisse voir des icônes de StatusBar sombres sur fond sombre; à confirmer sur build natif. Aucun test iOS/VoiceOver n’a été fait.
