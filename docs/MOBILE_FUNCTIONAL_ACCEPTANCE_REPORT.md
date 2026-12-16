# CampusFlow — Rapport de recette fonctionnelle mobile (Phase 15.4)

**Date :** 14 décembre 2026  
**Version source :** CampusFlow 0.1.0, Expo SDK 54, React Native 0.81.5  
**Périmètre :** recette mobile Parent/Élève Android/iOS; aucun changement métier réalisé.

## Décision

- **Recette fonctionnelle locale sur appareil : BLOCKED.** Aucun appareil Android connecté, aucun AVD configuré et aucun téléphone Expo Go/development build accessible. Sur cette machine Windows 10, Xcode, `xcrun`, simulateur iOS et appareil iOS ne sont pas disponibles.
- **Recette terrain Android/iOS : BLOCKED.** Aucun appareil n’a été testé; aucune capture réelle de la session CampusFlow n’a été produite.
- **Recette API authentifiée : BLOCKED.** L’application mobile utilise actuellement `https://campusflow.ma` (production). Aucune URL ni base de recette isolée avec comptes synthétiques n’est configurée dans le projet. Aucun appel n’a été fait à l’API de production. Le projet Laravel local est configuré vers MySQL `manahij_school`; il n’a pas été utilisé comme environnement manuel afin d’éviter de lire ou modifier les données locales importées.
- **Production : NO GO.** Les risques P0 de signature AAB et d’isolation de l’API déployée restent ouverts; les vulnérabilités npm résiduelles de Phase 15.3 restent documentées.

## Environnements inventoriés

| Ressource | Résultat réel |
|---|---|
| Hôte | Windows 10 (build 26300) |
| Android Studio | Installé sous `C:\Program Files\Android\Android Studio`; non lancé |
| Android SDK | `C:\Users\Achraf TAHRAOUI\AppData\Local\Android\Sdk`; platforms android-36 et android-36.1; build-tools 35.0.0, 36.0.0, 36.1.0 et 37.0.0 |
| Variables Android | `ANDROID_HOME` et `ANDROID_SDK_ROOT` absentes; `android/local.properties` ne contient que `ndk.dir` |
| ADB | Présent dans `platform-tools`; `adb devices -l` ne retourne aucun appareil |
| Émulateur / AVD | Binaire présent, mais `emulator -list-avds` ne retourne aucun AVD |
| Expo Go / development build | Aucun device connecté sur lequel le démarrer; non testé |
| iOS | Hôte Windows; `xcrun` et simulateur iOS absents; aucun appareil iOS |
| API mobile | URL configurée `https://campusflow.ma` (production); recette authentifiée distincte non identifiée/configurée |
| Backend local | Dossier Laravel accessible. `.env` indique APP_ENV local, URL `campusflow.localhost` et MySQL local `manahij_school`; aucune requête web manuelle effectuée |
| Base des tests Laravel | `phpunit.xml` impose `DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`; aucun cache de configuration trouvé. Les 16 tests MobileApi exécutés sont restés en mémoire |
| Comptes de recette | Aucun compte fictif/synthétique fourni dans un environnement de recette; aucune donnée créée |
| Artefacts Android locaux | APK debug et APK nommé release préexistants du 7 décembre; le dernier est versionCode 1 / versionName 0.1.0 et signé `CN=Android Debug`. Aucun AAB trouvé dans les outputs examinés; artefacts non installés |

## Comptage de la matrice manuelle

La matrice recense **137 scénarios fonctionnels distincts**. Chacun devait être joué sur Android et iOS, soit **274 exécutions plateforme**. Résultat de la recette manuelle : **0 PASS, 0 FAIL, 274 BLOCKED, 0 NOT RUN**, car le lancement sur appareil et l’accès authentifié à un backend de recette sont des prérequis à la preuve. Les dimensions responsive, thèmes et langues ne sont pas comptées comme vérifiées sur simple inspection statique.

La matrice d’identifiants, des scénarios, motifs de blocage et niveaux de preuve est dans [`MOBILE_ACCEPTANCE_TEST_MATRIX.md`](MOBILE_ACCEPTANCE_TEST_MATRIX.md). Aucun bug produit n’est marqué FAIL faute d’exécution reproductible; les blocages/constats sont enregistrés dans [`MOBILE_DEFECT_REGISTER.md`](MOBILE_DEFECT_REGISTER.md).

## Résultats locaux réellement exécutés

| Vérification | Résultat | Limite |
|---|---|---|
| `npm run typecheck` | PASS | Statique uniquement |
| 13 suites `test:*` mobiles | PASS | Automatisées, ne valent pas recette visuelle/appareil |
| `npx expo install --check` | PASS | Dépendances à jour |
| `npx expo-doctor` | 17/18, avertissement | Sync app.json avec dossiers natifs non vérifiée/corrigée dans cette phase |
| Export JavaScript Android | PASS, 1 027 modules, bundle 3 186 416 octets | Bundle Metro, pas APK/AAB installable |
| Export JavaScript iOS | PASS, 1 027 modules, bundle 3 173 959 octets | Bundle Metro, pas IPA/simulateur |
| Contraste et i18n | PASS via les scripts de tests | Ne couvre pas le lecteur d’écran ni tous les layouts sur device |
| PHPUnit Laravel ciblé | PASS, 16 tests / 314 assertions sur SQLite `:memory:` | Code local seulement; ne prouve ni l’API hébergée, ni MySQL/concurrence |
| `git diff --check` | PASS | Vérifie l’espace/formatage du diff de travail |
| `git diff --cached --check` | FAIL sur 5 lignes d’espaces finaux préexistants | Aucun index réécrit; détail au registre |
| npm audit | 23 nœuds : 0 critical, 2 high, 21 moderate | Détails et décisions conservés dans le rapport Phase 15.3 |

Les bundles courants sont 3.19 MB Android et 3.17 MB iOS, cohérents à un octet près avec les tailles exactes précédemment consignées (Android 3 186 417; iOS 3 173 958). Cela ne mesure pas la fluidité, le démarrage, la mémoire ou la consommation réseau.

## Feature flags contrôlés en lecture seule

- `MOBILE_FEATURES.grades` reste `false`.
- `EXPO_PUBLIC_HOMEWORK_ENABLED` est `true` dans les profils EAS development et preview, `false` en production.
- `EXPO_PUBLIC_HOMEWORK_PROGRESS_ENABLED` reste `false` dans ces profils.
- Le comportement a été vérifié par lecture de `src/config/app.ts` et des seules clés concernées de `eas.json`; aucune valeur n’a été modifiée. Les écritures devoirs et les notes ne sont pas activées en production.

## Résultats par module

Tous les scénarios manuels Parent et Élève — authentification, sélection d’élève, Accueil, Vie scolaire, planning, assiduité, Homework, paiements, transport, messages, profil, navigation, thèmes, langues, responsive, accessibilité, erreurs et performances — sont BLOCKED sur appareil. La liste exhaustive et les ID sont dans la matrice. Les tests automatisés locaux de ces domaines restent PASS selon les suites réellement exécutées; ils ne fournissent aucune preuve terrain Android/iOS.

## Captures d’écran

Aucune capture réelle n’est disponible pour cette phase : aucun appareil/émulateur n’a pu afficher l’application. Aucune maquette ou capture d’une autre session n’est présentée comme preuve de recette.

## Corrections et anomalies

Aucun défaut d’interface n’a pu être reproduit sans runtime. Aucune correction métier ou UI n’a été effectuée. Le registre contient les bloqueurs vérifiés : absence de test device/AVD et backend recette, APK « release » debug-signé/versionCode ancien, alerte Expo Doctor, vulnérabilités npm restantes, risques P0/P1 antérieurs et whitespace staged préexistant.

## Validations nécessaires pour reprendre la recette

1. Connecter un appareil Android avec Expo Go compatible ou un development build, ou créer/fournir un AVD; configurer l’accès ADB dans la session.
2. Fournir un appareil iOS avec build installable ou un Mac avec Xcode/simulateur.
3. Fournir une URL d’API de recette isolée et des comptes fictifs Parent/Élève couvrant les profils du brief; ne pas utiliser l’URL production ni des comptes de clients.
4. Préparer des données de recette contrôlées pour inscriptions, deux écoles, paiements, assiduité, planning, transport, messages et devoirs; autoriser explicitement les écritures uniquement dans la recette.
5. Produire un AAB de test signé par la chaîne attendue avant d’exécuter le parcours release; le présent brief n’autorise pas de build EAS.

**Conclusion Phase 15.4 :** automatisation et exports locaux validés; recette fonctionnelle réelle **non validée / bloquée**. Attendre appareils et environnement de recette. Ne pas commencer Phase 15.5.

## Actualisation de la recette — 14 décembre 2026

Cette actualisation remplace le constat initial « aucun AVD/appareil » ci-dessus. Un AVD Android `campusflow` a pu démarrer (émulateur Pixel x86_64, Android 17 / API 37, 1080×2400, 420 dpi, font scale 1.0). Android Studio, SDK 36/36.1 et ADB sont installés. L’AVD est ensuite devenu indisponible pendant l’essai du development client.

### Exécutions réellement réalisées

- APK `debug` compilé localement avec `:app:assembleDebug` : **BUILD SUCCESSFUL**; installé avec `adb install -r`. C’est un build de débogage local, pas un artefact release ou Play.
- L’APK installé n’a pas chargé le bundle Metro au premier démarrage et est resté sur le splash. Le lien dev-client a ensuite échoué à joindre Metro (adresse LAN `192.168.10.167:8081`); l’AVD s’est arrêté. Le démarrage natif de l’APK est donc **BLOCKED**, malgré compilation et installation réussies.
- Expo Go sur le même AVD, avec le serveur Expo déjà actif dans ce dépôt, a rendu l’onboarding en Light; le bouton Ignorer a ouvert Login. Login a été observé en Light et en Dark après changement du mode nuit Android. Captures anonymes : splash natif Light (`android-emulator-launch.png`), onboarding Light (`android-onboarding-light.png`), Login Light (`android-login-light.png`) et Login Dark (`android-login-dark.png`) sous `docs/screenshots/phase-15.4/`.
- Observation visuelle à confirmer sur binaire natif : dans la capture Expo Go Dark, les icônes de la barre système semblent sombres sur fond sombre. Ce n’est pas classé comme défaut confirmé car le conteneur de test était Expo Go et le test APK natif n’a pas atteint l’interface JS.
- Aucun identifiant, mot de passe, token, dossier élève ou donnée financière n’a été utilisé ni capturé. Aucun appel manuel à `https://campusflow.ma` n’a été fait.

### Contrôles automatiques et configuration

- `npm run typecheck` : réussi.
- Les 13 scripts `test:*` (API client, URL serveur, navigation, auth, Home, école, finance, messages, profil, feedback, contraste, i18n, devoirs) : réussis.
- `npx expo install --check` : exit 0; contrôle effectué sur le catalogue local car le réseau est désactivé, donc versions distantes non vérifiées.
- `npx expo-doctor` : 17/18. Le seul échec est le contrôle CNG : les dossiers `android/ios` coexistent avec propriétés natives Expo non synchronisées. Aucun prebuild n’a été exécuté.
- Exports JavaScript Expo Android et iOS : réussis.
- Build Android debug Gradle : réussi après fourniture temporaire de `ANDROID_HOME`/`ANDROID_SDK_ROOT` au processus; aucun fichier local.properties ni signature release modifié.
- `git diff --check` : réussi. `git diff --cached --check` : échec avant nettoyage ciblé sur deux espaces finaux déjà présents dans `docs/BRAND_HARMONIZATION_REPORT.md`; le fichier est corrigé et restagé uniquement de façon ciblée; recontrôle final requis.

### État de couverture / blocages

Seuls les scénarios visuels de lancement onboarding, action Ignorer → Login et thème système Light/Dark sont passés dans Expo Go. Les scénarios parent/élève et tous les modules authentifiés demeurent bloqués : l’URL mobile configurée est la production `https://campusflow.ma`, aucune API/base de recette et aucun compte fictif parent/élève ne sont fournis. Aucune requête de test ne sera envoyée en production. Aucun appareil iOS, Xcode, simulateur iOS ou build iOS n’est disponible sur cet hôte Windows. Les tailles tablette, lecteur d’écran, Reduce Motion, taille de texte, erreurs réseau et tests de performance ne sont pas exécutés.

**Décision Phase 15.4 :** recette partielle; la couverture fonctionnelle Android/iOS n’est pas complète. **Phase 15.5 : NO GO** tant que l’API/les comptes de recette, le lancement natif Android, la validation iOS et les risques P0/P1 de sécurité/signature ne sont pas levés.

## Addendum de recette — 15 décembre 2026

Les 14 suites de vérification locales réussissent. Un affichage de l’Accueil dans Expo Go sur un émulateur Android a été observé. La session possédait un compte déjà connecté avec des données réelles. Aucun parcours de données n’a été ouvert et aucune action métier n’a été effectuée. Les scénarios Parent, Élève, absence d’enfant, sélection, paiements, messages, devoirs et déconnexion restent à exécuter en préproduction avec comptes fictifs. Aucune recette iOS n’a été réalisée.
