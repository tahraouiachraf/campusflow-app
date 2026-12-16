# CampusFlow — rapport de préparation à la production

**Date : 14 décembre 2026**  
**Décision : NO GO production / NO GO Google Play / NO GO App Store.** Cette décision reflète des preuves manquantes et des bloqueurs concrets, pas un jugement sur la qualité du code seule.

## Configuration observable

- Expo SDK déclaré : `~54.0.35`; dépendance installée observée précédemment : Expo `54.0.38`.
- React Native : `0.81.5`; TypeScript strict.
- Identifiant Android et iOS : `ma.campusflow.app`.
- Version Expo et Gradle vérifiée le 15 décembre 2026 : 1.0.0; versionCode Android local : 9. Le package npm 0.1.0 est distinct de la version commerciale. Les compteurs EAS distants lus antérieurement sont Android 9 et iOS 8; Play Console doit encore confirmer le maximum téléversé.
- Projet EAS configuré; profils `development`, `preview`, `production` présents.
- Drapeaux Homework : activable en development/preview; écriture désactivée dans ces deux profils; lecture et écriture désactivées dans production. Grades reste désactivé.
- URLs publiques configurées : `https://campusflow.ma/privacy-policy`, `/terms-of-use`, `/support`; contact `contact@campusflow.ma` (à vérifier dans les fiches store et pages réellement publiées).
- Permissions de stockage héritées bloquées dans la configuration Expo. Confirmer la liste fusionnée sur AAB natif.
- `android.usesCleartextTraffic` a été retiré de `app.json` car invalide selon Expo Doctor; `android/app/src/main/AndroidManifest.xml` continue de fixer `usesCleartextTraffic="false"`.

## Contrôles réalisés ici

| Contrôle | Résultat |
|---|---|
| TypeScript et 13 suites automatisées | Réussis avant la mise à jour npm compatible; relance post-mise-à-jour à consigner |
| Expo install check | Réussi avant la mise à jour npm; relance post-mise-à-jour à consigner |
| Expo Doctor | 17/18; seul défaut restant : propriétés natives non synchronisées avec les dossiers Android/iOS existants |
| Bundling JavaScript Expo | Android et iOS réussis, chacun 1 027 modules; pas de compilation native |
| Contraste | Assertions passent; ratios détaillés ci-dessous |
| Traductions | 219 clés littérales inspectées; aucun mapping littéral manquant selon le vérificateur |
| `git diff --check`, `git diff --cached --check` | Réussis avant les dernières modifications dépendances/docs; relance finale requise |
| npm audit | Baseline antérieure : 25 avis; après modifications Phase 15.4.0 : 23 avis, 0 critique, 2 élevés, 21 modérés. |
| Signature Android | Gradle utilise maintenant signingConfigs.release, injecté par EAS. Validation du certificat de signature pour un AAB actuel encore nécessaire |
| API auth/isolation live, appareil Android/iOS, App Review/TestFlight | Non exécutés; ne pas annoncer réussite |

## Bloqueurs et plan de levée

| ID / priorité | Risque et preuve | Action de sortie | Validation attendue |
|---|---|---|---|
| PROD-01 / P0 | Le build release Gradle utilise signingConfigs.release prévu pour recevoir les credentials EAS. AAB actuel et empreinte de signature encore à vérifier. | Générer un artefact via le workflow autorisé, vérifier sa signature et comparer empreinte au certificat attendu dans Play. Ne jamais afficher ni committer la clé privée. | AAB natif vérifié et certificat correspondant au compte Play confirmé. |
| PROD-02 / P0 | Les tests API backend dédiés passent mais aucune recette authentifiée n’a démontré l’isolation établissement/élève. | Exécuter la matrice de `docs/RECETTE_FONCTIONNELLE.md` sur backend de test, parent/élève, mêmes et autres établissements; aucun test intrusif en production. | Réponses attendues 401/403/404 sans fuite de données; journaux sans secret; preuves datées et pseudonymisées. |
| PROD-03 / P1 | Audit npm après correctifs compatibles : 3 high + 22 moderate. Correctifs restants proposés impliquent des ruptures (Expo/RN/SVG) pour certaines dépendances. | Inventorier advisory et disponibilité amont; traiter par migration planifiée dans branche séparée, avec test de compatibilité SDK. Ne pas lancer `npm audit fix --force`. | Audit signé/horodaté et zéro high/critical ou acceptation documentée par propriétaire sécurité. |
| PROD-04 / P1 | API réelle, profils, paiement, notification et devoirs non testés sur appareils. | Effectuer la recette du document fonctionnel en préproduction avec comptes de test, Android physique et iPhone/TestFlight. | Parcours parent/élève conformes, captures et versions d’appareil/commit consignées. |
| PROD-05 / P1 | Formulaires de confidentialité et suppression, catégories d’âge, Data safety/App Privacy et contenu store non prouvés ici. | Revoir les traitements réels backend, sous-traitants et rétention avec le responsable produit/juridique; compléter Play Console et App Store Connect. | Déclarations conformes aux flux réels, URLs publiques accessibles, parcours de suppression conforme. |
| PROD-06 / P1 | Expo Doctor 17/18 signale propriétés Prebuild dans `app.json` avec des dossiers natifs committés/non régénérés. | Définir et documenter la source de vérité native; comparer config Expo et manifests/projet Xcode. Éviter `prebuild --clean` tant qu’une sauvegarde/revue des changements natifs n’est pas préparée. | Configuration Android/iOS vérifiée et sans dérive avant EAS Build. |
| PROD-07 / P1 | `versionCode` local et version remote EAS ne sont pas une preuve de version candidate. | Lire la version source EAS et les informations de l’artefact/Play; incrémenter uniquement lors d’une release approuvée. | versionName/versionCode/build number et notes de release cohérents. |

## Tests visuels et appareils requis

Consulter `docs/RESPONSIVE_TEST_MATRIX.md` et `docs/ACCESSIBILITY_REPORT.md`. La préparation locale ne prouve pas TalkBack/VoiceOver, clavier, Safe Area, réduction de mouvement, rendu réel, notifications, partage, performances ou crash-free sur les appareils ciblés.

## Critères GO

Ne passer à GO que lorsque PROD-01 à PROD-07 sont résolus ou acceptés par le propriétaire compétent, les parcours de recette sont signés, le vrai artefact est vérifié et les déclarations de store correspondent au produit réellement livré. Cette intervention ne déclenche aucun build cloud ni publication.

## Recontrôle final après déduplication — 14 décembre 2026

Le doublon transitoire React Native 0.89 a été supprimé; seule la version projet `0.81.5` reste dans `npm ls react-native`. TypeScript, toutes les suites, Expo install-check, exports Android/iOS et `git diff --check` / `git diff --cached --check` ont été relancés avec succès. Expo Doctor reste à 17/18 pour la désynchronisation native décrite plus haut. Audit npm : 25 (3 high, 22 moderate, 0 critical). Aucun build natif/EAS ni test sur appareil n’a été produit.

## État du backend Homework (résultats consignés Phase 16.2)

Le rapport backend dédié indique 12 tests MobileApiV1 réussis (276 assertions). La suite Laravel globale comptait 159 tests réussis et 29 échecs, identiques à la baseline antérieure et hors module Homework. Les tests sur SQLite ne prouvent pas le comportement de concurrence MySQL. Aucun appel authentifié à la recette ni test d’écriture en production n’a été effectué dans cette consolidation. Les endpoints sont donc testés dans le code backend, mais l’isolation réelle et la compatibilité avec l’API déployée restent P0 jusqu’à exécution du protocole autorisé.

## Phase 15.1 — configuration native et signature (14 décembre 2026)

Le build local release ne pointe plus vers le keystore debug; EAS production résolu est store + credentials remote, avec autoIncrement. Les versions EAS lues en lecture seule sont Android 9/iOS 8. Debug garde sa configuration. Les clés n’ont été ni vues ni modifiées, credentials.json est ignoré. Expo Doctor reste à 17/18 pour la configuration mixte native/CNG; Gradle manifest merge a échoué avant exécution faute d’Android SDK. Aucun AAB n’était disponible. Le certificat d’upload et la signature AAB restent P0 ouverts. Voir `docs/ANDROID_SIGNING_VALIDATION.md`.

## Phase 15.2 — nouvelle vérification sécurité backend (14 décembre 2026)

La couverture locale a été étendue au-delà des devoirs : 18 routes auditées, 16 tests API combinés/314 assertions passés sur SQLite `:memory:`. Les tentatives de login sont limitées, les comptes inactifs refusés; tests de scopes parent/enfant, école, année, finance, présence, notes et messages passés. Les tests Homework Phase 16.2 sont réutilisés. La suite complète compte 162 réussites et les 29 mêmes échecs préexistants. Cette preuve concerne le code local, pas l’API hébergée. Le protocole préproduction n’a pas été possible; **PROD-02 reste P0 ouvert**. Risque P1 à arbitrer : certains endpoints API acceptent les rôles staff autorisés par `SchoolPermissions`, alors que l’interface mobile famille masque ces écrans. Aucun changement de permission n’a été apporté. Aucun test concurrent MySQL n’est disponible.

## Phase 15.4 — décision de recette (14 décembre 2026)

NO GO production maintenu. Les scénarios appareil sont bloqués (aucun device/AVD Android; pas de Xcode/iOS) et l’API configurée est production, sans endpoint préproduction authentifié. Aucun appel de production n’a été fait. Les tests mobiles locaux (13 suites), exports JavaScript et 16 tests Laravel SQLite mémoire réussissent, mais ne remplacent pas la recette Parent/Élève. Un APK antérieur nommé release est signé par `Android Debug` (code 1, version 0.1.0); aucun AAB de distribution disponible. Voir le rapport Phase15.4 et le registre des blocages.

## Phase 15.4.0 — harmonisation de marque verte (14 décembre 2026)

- Tokens, composants partagés, surfaces Light/Dark, gradients d’action, Header, Login, onboarding, navigation et couleurs natives harmonisés sur le favicon local vert. Bleu conservé pour les fonctions informatives et certains modules métier; rouge/orange restent sémantiques.
- Icônes Expo/Android, splash Dark/Light, wordmark et illustrations onboarding mis à jour. `expo-splash-screen` ajouté selon la compatibilité SDK 54.
- Contraste calculé depuis les tokens et asserté avec `test:contrast`; détail dans `docs/BRAND_HARMONIZATION_REPORT.md`. Inventaire et références dans `docs/BRAND_ASSETS_INVENTORY.md`.
- Aucune logique métier/API/permission/feature flag, aucun ID/version natif, aucun backend touché. Pas de prebuild, build cloud, commit, push ou déploiement.
- État terrain : aucun ADB/device connecté; captures Light/Dark et rendu natif restent à exécuter. Phase 15.4 mise en pause jusqu’à validation utilisateur de cette identité.

Phase 15.4.0 : identité de marque mobile verte intégrée, mais publication demeure NO GO tant que la signature, les risques sécurité/dépendances et les validations terrain ne sont pas levés. Expo Doctor : 17/18 (config native non synchronisée); npm audit : 23 avis (2 élevés, 21 modérés). Exports JS réussis ne valent pas builds natifs. Voir docs/BRAND_HARMONIZATION_REPORT.md.
## Mise à jour Phase 15.4 — 14 décembre 2026

La recette réelle est partielle : tests automatiques/export Android-iOS réussis; compilation APK debug Android réussie; rendu Expo Go Android limité à Onboarding et Login Light/Dark avec captures. Aucun parcours parent/élève ni API de production n’a été testé. iOS appareil/simulateur reste indisponible. L’Expo Doctor demeure à 17/18 sur le contrôle de synchronisation native/CNG. Cette recette ne clôt ni le risque de signature AAB, ni l’isolation serveur P0/P1, ni les advisories npm ouverts. État production maintenu **NO GO**.

## Addendum de vérification — 15 décembre 2026

Les constats antérieurs ci-dessus incluent des valeurs et indisponibilités historiques. Au contrôle du 15 décembre, `app.json` et `android/app/build.gradle` déclarent `1.0.0`; Gradle annonce `versionCode 9`. Le package npm `0.1.0` est distinct. Les compteurs EAS distants lus antérieurement sont Android 9 et iOS 8. Le profil EAS production conserve les compteurs distants avec auto-incrément.

La configuration Gradle actuelle associe le build type `release` à `signingConfigs.release`, et non à `signingConfigs.debug`. Le commentaire du fichier prévoit l’injection du keystore par EAS. Cela ne valide pas la signature d’un AAB réel, qui reste un risque P0 jusqu’à comparaison de l’empreinte avec le certificat d’upload attendu.

Le 15 décembre, TypeScript et les 14 suites `test:*` ont réussi. Expo install-check a validé les dépendances selon sa carte locale mais n’a pas pu joindre le service Expo. Expo Doctor et npm audit ont échoué à démarrer ou interroger leurs services à cause de `ENOTFOUND registry.npmjs.org`. Les deux exports JavaScript ont réussi avec `--no-bytecode`; l’export Hermes standard a été empêché par une erreur de permission d’écriture temporaire. Ces exports ne sont pas des builds natifs.

Un émulateur Android a montré l’écran Accueil dans Expo Go, avec une session restaurée contenant des données personnelles. Aucune navigation fonctionnelle n’a été poursuivie. Aucune capture de recette ni validation d’API hébergée n’est revendiquée. La décision reste NO GO Android et iOS. Voir `FINAL_RELEASE_REPORT.md` et `LAUNCH_CHECKLIST.md`.
