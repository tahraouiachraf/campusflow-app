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
