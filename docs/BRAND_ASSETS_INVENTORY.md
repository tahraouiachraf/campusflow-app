# CampusFlow — Inventaire des assets de marque

**Date : 14 décembre 2026 — Phase 15.4.0**

| Asset / ressource | Utilisation | Source / traitement | Contrôle |
|---|---|---|---|
| `C:\xampp\htdocs\manahij-school\public\favicon.svg` | Référence de marque locale | Fond `#147D72`, C blanc, point or `#E5C16D` | Inspecté; backend non modifié |
| `assets/campusflow-brand-mark.svg` | Source vectorielle de l’icône | Reproduction du favicon local | Référence versionnée |
| `assets/campusflow-icon.png` | Icône Expo / icône d’app | Raster carré 1024×1024 issu du logo SVG | PNG décodable, 1024×1024 |
| `assets/campusflow-adaptive-foreground.png` | Foreground Android adaptive icon | Transparence + marque blanche/or | PNG décodable, 1024×1024 |
| `assets/campusflow-wordmark.png` | Wordmark mobile | Wordmark existant recoloré et pictogramme remplacé | PNG décodable, 2172×724 |
| `assets/onboarding/onboarding-welcome.png` | Illustration onboarding accueil | Illustration existante réharmonisée | 1199×1312 |
| `assets/onboarding/onboarding-school-life.png` | Illustration onboarding vie scolaire | Illustration existante réharmonisée | 1240×1269 |
| `assets/onboarding/onboarding-communication.png` | Illustration onboarding communication | Illustration existante réharmonisée | 1240×1269 |
| `android/app/src/main/res/mipmap-*/campusflow_launcher*.png` | Icônes Android legacy et fallback | Variantes densité standard + ronde | Présentes pour mdpi à xxxhdpi |
| `android/app/src/main/res/mipmap-anydpi-v26/campusflow_launcher*.xml` | Icônes adaptatives Android 8+ | Foreground vectoriel et fond vert | XML référencé par le manifeste |
| `android/app/src/main/res/drawable-*/splashscreen_logo.png` | Logo splash Android | Variantes générées depuis le logo | Présentes pour mdpi à xxxhdpi |
| `android/app/src/main/res/values*/colors.xml` et `styles.xml` | Fonds et barres système natives | Light/Dark vert et neutres | XML relu; build natif requis pour preuve finale |

`app.json` référence l’icône, l’adaptive foreground et le splash Light/Dark. Le nom du package, les bundle IDs, la version, le slug et le projet EAS sont inchangés. Les captures de store ne sont pas recalculées par cette phase. `expo-splash-screen` est ajouté à la version compatible Expo SDK 54 pour supporter le paramètre `dark` du splash.

**Limites :** le site public n’était pas joignable; le CSS du dépôt web local emploie encore du bleu. L’identité mobile est donc dérivée de l’asset officiel local vert et de la palette verte explicitement indiquée. L’apparence native des icônes/splash doit encore être confirmée dans une build installée Android et iOS.

## Contrôle pendant la Phase 15.4 — 14 décembre 2026

Le bundle Expo Go Android affiche le logo/wordmark et l’illustration onboarding avec la nouvelle identité verte en Light; Login est capturé en Light et Dark. Le build debug Android consomme les ressources natives et compile, sans erreur; toutefois l’application native n’a pas dépassé son splash faute de connexion Metro. L’icône du launcher et le splash de release restent donc non validés visuellement. Introspection Expo : variantes iOS et Android du splash sont produites; iOS `UIUserInterfaceStyle: Automatic`. `expo-system-ui ~6.0.9` est présent pour la compatibilité Android. Aucun iOS natif ne peut être généré/testé sur Windows, aucun prebuild exécuté.
