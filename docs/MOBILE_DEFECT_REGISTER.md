# CampusFlow — Registre des anomalies et blocages de recette (Phase 15.4)

Aucun défaut fonctionnel de l’application n’a été classé FAIL : les parcours UI n’ont pas été exécutés. Les lignes ci-dessous décrivent des blocages ou constats vérifiés, pas des résultats de tests imaginés.

| ID | Priorité | Statut | Module / plateforme | Constat et preuve | Impact | Action requise |
|---|---|---|---|---|---|---|
| ACC-BLOCK-01 | P0 | BLOCKED | Tous / Android | `adb devices -l` liste zéro appareil; `emulator -list-avds` ne liste aucun AVD, malgré SDK/Android Studio installés. | Aucun parcours fonctionnel, visuel, accessibilité, performance ni capture Android réelle. | Fournir/connecter un device autorisé ou AVD et lancer Expo Go/development build. |
| ACC-BLOCK-02 | P0 | BLOCKED | Tous / iOS | Poste Windows 10; `xcrun` absent; aucun simulateur/appareil iOS observé. | Aucun parcours iOS terrain, VoiceOver ni capture iOS. | Fournir un Mac/Xcode Simulator ou appareil iOS avec build installable. |
| ACC-BLOCK-03 | P0 | BLOCKED | API/Parent/Élève | App config `DEFAULT_SERVER_URL=https://campusflow.ma` (production); aucune URL/DB recette authentifiée identifiée. Le `.env` Laravel local pointe MySQL `manahij_school`, donc aucun test manuel n’y a été dirigé. | Impossible de vérifier les comptes et données multi-profils sur un environnement approuvé; production non sondée. | Fournir API de recette isolée et comptes fictifs Parent/Élève + données contrôlées. |
| SEC-15.1-ART-01 | P0 | À corriger avant release | Signature Android | APK nommé `app-release.apk` préexistant daté 7 déc. 2026, versionCode 1 / versionName 0.1.0. `apksigner` le valide mais le certificat est `CN=Android Debug`, donc ce n’est pas la preuve d’un artefact de distribution. Aucun AAB trouvé dans outputs examinés. | Impossible de valider signature/certificat Play ou d’utiliser cet APK comme build release. | Générer ultérieurement un AAB signé via la chaîne approuvée, contrôler hash et certificat d’import Play; respecter l’autorisation distincte de build. |
| CONF-15.1-01 | P1 | Ouvert | Expo / Android+iOS | Expo Doctor 17/18 : dossiers natifs existants et propriétés `app.json` non synchronisées (orientation, icon, splash, UI style, iOS/Android/plugins). | Risque que le build EAS/native n’utilise pas les valeurs Expo attendues. | Choisir et appliquer une stratégie native/CNG approuvée dans une phase dédiée; retester sans prebuild destructif non autorisé. |
| DEP-15.3-01 | P1 | Ouvert | Supply chain | `npm audit`: 23 paquets/nœuds vulnérables (0 critique, 2 haut, 21 modérés); `image-size` et `tar` hauts restent sur des ranges bloqués par Metro/Expo CLI. | Risque de dépendances de build; ne pas confondre avec preuve d’inclusion dans le binaire. | Suivre les corrections upstream, réévaluer sur versions Expo/RN compatibles; voir rapport/plan Phase15.3. |
| API-15.2-P1 | P1 | Ouvert | API mobile / rôles staff | Certains endpoints serveur autorisent des rôles staff via permissions serveur; la portée attendue côté mobile reste à confirmer. | Le masquage UI seul ne constitue pas une autorisation; recette réelle manquante. | Arbitrer produit/serveur et valider les réponses d’accès en préproduction; ne modifier aucune permission sans décision dédiée. |
| GIT-QA-01 | P2 | Préexistant | Index Git / docs | `git diff --cached --check` échoue sur cinq lignes d’espaces finaux dans `docs/ANDROID_SIGNING_VALIDATION.md`, `docs/FINAL_PROJECT_STATUS.md` (2), `docs/NATIVE_CONFIGURATION_REPORT.md`, `docs/PRODUCTION_READINESS_REPORT.md`. État déjà présent avant cette phase et noté Phase15.3. | Le check staged reste rouge; corriger au prochain nettoyage autorisé. | Conserver l’index actuel; nettoyer précisément les lignes dans un lot séparé après confirmation du propriétaire des changements staged. |
| ACC-CAP-01 | P2 | BLOCKED | Captures store / Android+iOS | Aucun appareil et aucune capture réelle produite dans cette phase. | Pas de preuve visuelle pour les parcours Light/Dark, FR/EN ou listing. | Capturer les vrais écrans anonymisés lors de la recette sur devices disponibles. |

## Régressions produit

- Régressions reproductibles introduites pendant cette phase : aucune.
- Anomalies visuelles fonctionnelles : NOT RUN/BLOCKED, non évaluables sans runtime.
- Corrections de code produit : aucune; les seuls changements de cette phase sont les rapports/checklists.
- État production : **NO GO** jusqu’à clôture des P0 et validation humaine du rapport.

## Actualisation des bloqueurs et constats — 14 décembre 2026

Cette section remplace les anciens constats d’absence totale d’environnement Android/capture. Aucune anomalie fonctionnelle confirmée n’a été corrigée dans le produit pendant cette recette; seuls `app.json` et les dépendances Splash nécessaires ont été ajustés pour permettre la configuration Dark Expo SDK 54. Les modifications de marque/native du lot 15.4.0 sont conservées.

| ID | Priorité | Statut | Constat actualisé | Action |
|---|---|---|---|---|
| ACC-BLOCK-01 | P0 recette | Partiellement levé | SDK/ADB/Studio présents; AVD `campusflow` démarre et Expo Go a affiché onboarding puis Login Light/Dark. L’APK debug compile et s’installe, mais son client dev ne charge pas Metro; AVD ensuite indisponible. | Relancer AVD et connecter le dev-client via un hôte/port joignable; tester les parcours natifs complets. |
| ACC-BLOCK-02 | P0 recette iOS | BLOCKED | Toujours Windows, sans `xcodebuild`, Xcode ou simulateur/appareil iOS. | Exécuter recette iOS sur Mac/Xcode ou device physique avec build installable. |
| ACC-BLOCK-03 | P0 recette API | BLOCKED | Le mobile pointe vers production `https://campusflow.ma`; aucun environnement isolé ni compte synthétique; aucun appel production n’a été fait. | Fournir URL/base de recette et comptes fictifs contrôlés Parent 0/1/N + Élève. |
| CONF-15.4-DARK-01 | P1 à confirmer | À confirmer | Capture Login Dark Expo Go : icônes/statusbar paraissent sombres sur fond sombre, alors que le contenu est en Dark. Le code racine choisit déjà le style clair lorsque Dark est actif. | Confirmer avec APK natif réellement chargé; ne pas attribuer à l’app avant test hors Expo Go. |
| CONF-15.4-CNG-01 | P1 | Ouvert | `expo-doctor` 17/18; le seul échec porte sur `android/ios` présents avec des champs app.json non synchronisés sans prebuild. | Définir la stratégie native/CNG dans une phase autorisée; aucun prebuild ici. |
| ACC-CAP-01 | P2 | Partiellement levé | Trois captures réelles Expo Go Android, onboarding Light et Login Light/Dark, sans données de compte. Aucune capture iOS, module authentifié ou binaire release. | Compléter les captures sur device/build recette, FR/EN et modules autorisés. |

Les P0/P1 historiques restent ouverts : signature/chaîne AAB de distribution, isolation des données API en production, portée des rôles mobiles et audit de vulnérabilités npm (23 advisories : 2 hautes, 21 modérées, zéro critique au dernier état documenté). Aucun changement de permission ni vérification de production n’a été effectué.

## État des blocages — 15 décembre 2026

- **P0 — sécurité de l’API hébergée** : aucun environnement de recette authentifié avec comptes fictifs n’a été disponible. Les tests locaux ne valident pas l’isolation réelle en production.
- **P0 — signature Android** : aucun AAB actuel n’a été produit et son empreinte n’a pas été vérifiée. La configuration Gradle attend le keystore `release` injecté par EAS.
- **P1 — audit de dépendances** : l’audit npm n’a pas pu contacter son endpoint. Les vulnérabilités précédemment consignées restent ouvertes.
- **P1 — recette multiplateforme** : un seul affichage de l’Accueil Android dans Expo Go a été observé. Les parcours complets, iOS, thèmes, langues et accessibilité restent non validés.
- **P1 — état des stores** : le propriétaire déclare qu’aucune version n’a été soumise. Les fiches CampusFlow, les pistes et les droits de publication n’ont pas été vérifiés en direct pendant cette intervention.

Le rapport final détaille les validations requises pour lever ces blocages.
