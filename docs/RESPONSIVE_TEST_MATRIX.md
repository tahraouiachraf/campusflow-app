# Matrice de validation responsive — CampusFlow

**Date : 14 décembre 2026.** Les exports JS et la revue de code valident la compilation responsive seulement; aucun test visuel sur appareil réel n’a été exécuté dans cette consolidation.

## Grille de test recommandée

| Profil | Dimensions/classes à couvrir | Scénarios | Résultat constaté ici |
|---|---|---|---|
| Petit Android | largeur utile ≤ 360 dp, hauteur courte | Login + clavier, Home grille, messages, tableau, BottomNavigation | Non testé visuellement; vérifier troncatures et CTA |
| Android standard | 360–430 dp | Parent 0/1/plusieurs enfants, devoirs, finance, modals | Bundling JS seulement |
| Android grand écran/tablette | > 600 dp | Contenu borné, cartes/grilles, modals et orientation prise en charge | Non testé visuellement |
| Petit iPhone | largeur utile ≤ 375 pt, Safe Areas | Login, clavier, footer, navigation retour, VoiceOver | Export JS iOS seulement |
| iPhone standard/grand | 390–440 pt | Light/Dark, FR/EN, lecteur d’écran, bottom sheet | Non testé visuellement |
| iPad | supportsTablet activé | Largeurs, maxWidth, split view si pris en charge, clavier | Non testé; bundle ne prouve pas le layout |
| Texte agrandi | réglages système 130–200 % | Libellés longs FR/EN, boutons, erreurs, titres et badges | Tests terrain requis |

## Contrôles par composant

| Zone | Risque à vérifier | Critère d’acceptation |
|---|---|---|
| Login | Clavier masque le champ/CTA; legal footer déborde | Scroll et Safe Area; CTA atteignable; footer reste lisible |
| Header / statut | Nom long, statut-bar et vagues superposées | Aucun chevauchement ni contraste insuffisant |
| Accès rapides/Home | Grille en écran étroit ou libellé de deux lignes | Largeurs uniformes, aucune carte hors écran |
| BottomNavigation | Libellé avec grande police; safe inset | Cibles confortables, labels lisibles et sélection synchronisée |
| Listes/pagination | Ligne longue, vide, erreur, refresh | Aucun contenu essentiel coupé; état et retry visibles |
| Formulaires | Labels, placeholder, erreur, clavier | Focus visible, validation lisible, saisie accessible |
| Modal/BottomSheet | Hauteur écran, clavier, geste retour | Contenu scrollable, fermeture claire, actions atteignables |
| Homework/Finance | Texte serveur long et nombres/devises | Wrap contrôlé; montant/statut restent compréhensibles |
| Images/icônes | Échelle, contraste, accessibilité | Pas de pixelisation; icône non décorative nommée |

## Tests techniques disponibles

- TypeScript, suites `test:*`, contrôle de contraste/i18n et exports Metro Android/iOS.
- Expo Doctor : un seul échec de synchronisation de configuration native résiduel; pas de validation du layout.
- Les dimensions de rendu et captures doivent être ajoutées à la recette avec modèle appareil, OS, densité, langue, thème et taille du texte.

## Limitations terrain

Aucune capture d’écran réelle n’a été prise pour cette clôture. Les contrôles Dynamic Type, TalkBack, VoiceOver, clavier réel, orientation, gestes, rotations et iPad restent ⏳ à exécuter. Ne pas déclarer « responsive validé » avant la fermeture de ces points.

## Phase 15.4 — dimensions non testées sur appareil

Les six dimensions cibles (320×568, 360×640, 390×844, 430×932, 768×1024 et 1024×1366) restent non exécutées : aucun device/AVD et aucun simulateur iOS. Les exports Metro ne constituent pas un test de layout. Statut terrain **BLOCKED**, voir `MOBILE_ACCEPTANCE_TEST_MATRIX.md`.

## Phase 15.4.0 — couverture responsive/visuelle
Les assets recolorés conservent leurs dimensions source; le logo principal reste un PNG carré 1024×1024 et les composants gardent les tokens de dimensions et marges en place. Aucun ADB/device n’est connecté à la clôture; les dimensions appareil, captures Light/Dark, tablettes et tailles de police ne sont pas déclarées testées. Répéter la matrice UI-02 sur appareils après build native.

## Mesure appareil effectuée — 14 décembre 2026

Une seule configuration a été exécutée : Android Emulator `campusflow`, 1080×2400 px, 420 dpi, font scale 1.0 (viewport approximatif 411×914 dp). Onboarding et Login tiennent à l’écran dans Expo Go; les captures sont dans `docs/screenshots/phase-15.4/`. Les autres tailles de téléphone, tablette, orientation, texte agrandi, clavier, iOS et lecteur d’écran restent non testés. Ne pas extrapoler ce résultat à la matrice complète.
