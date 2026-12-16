# CampusFlow — checklist de mise en production

**État au 2026-12-07 : NO GO sur iOS et Android.** Utiliser cette checklist comme registre de préparation; ne cocher que les vérifications réellement effectuées.

## Projet et configuration

- [x] Application Expo / React Native identifiée; configuration publique Expo valide.
- [x] `npm run typecheck` passe.
- [ ] Revue des modifications staged/unstaged et attribution avant commit.
- [ ] Dépendances vérifiées avec `expo install --check` dans un environnement réseau fiable.
- [ ] Audit `npm audit`/SBOM des dépendances et plan de correction documenté.
- [x] Configuration de version et logique de sélection du footer validées par tests. Version commerciale cible `1.0.0`; compteurs EAS lus en direct `9` Android et `8` iOS, prochains `10` et `9` avec autoIncrement. Le footer réel n’a pas encore été capturé après correctif.
- [ ] Environnements développement, préproduction et production séparés; endpoints HTTPS vérifiés.

## Android / Google Play

- [x] Build local `assembleRelease` réussi.
- [x] `targetSdkVersion 36` confirmé dans l’APK, conforme au seuil Google documenté pour le 31 août 2026.
- [x] Manifeste release vérifié; HTTP non chiffré et permissions stockage inutiles écartés.
- [ ] Configurer le certificat de signature de production géré et sauvegardé de façon sûre.
- [ ] Retirer la signature Android Debug de la configuration de release.
- [ ] Construire un AAB release signé; vérifier le certificat et les artefacts.
- [ ] Publier d’abord sur Internal testing; installer et tester sur appareil Android réel.
- [ ] Vérifier notifications, permissions, liens profonds, clavier, Safe Areas, PDF/partage, reprise après arrière-plan.
- [ ] Déclaration Data safety et formulaire de suppression de données cohérents avec les API.
- [ ] Fiche Play: description, icône, captures réelles, coordonnées support, classification d’âge, pays et compte reviewer.
- [ ] Vérifier la politique Families si l’app est destinée aux enfants ou aux familles dans les conditions prévues.

## iOS / App Store

- [ ] Build via EAS/macOS avec Xcode 26+ et SDK iOS 26+.
- [ ] Bundle ID, certificats/provisioning, push, capacités et icônes confirmés.
- [ ] Examiner manifest privacy et API à motif requis des SDK intégrés.
- [ ] Vérifier le comportement de Safe Area, clavier, notifications, export/partage sur iPhone et iPad.
- [ ] Installer et tester via TestFlight sur appareil physique.
- [ ] Politique de confidentialité dans l’application et les métadonnées App Store Connect.
- [ ] Déterminer la règle de suppression de compte applicable; fournir un parcours conforme si requis.
- [ ] Compléter App Privacy, questionnaire d’âge révisé, catégories et informations développeur.
- [ ] Fournir à App Review un compte de démonstration valide et les étapes d’accès si le login est nécessaire.
- [ ] Préparer captures réelles, description, mots-clés, support, URLs légales et notes de revue.

## Sécurité, données et métier

- [ ] Audit backend Laravel et API: authentification, expiration de session, autorisations par profil, isolation établissement.
- [ ] Vérifier qu’aucun secret, jeton, mot de passe, donnée élève ou donnée de paiement n’est écrit dans les logs.
- [ ] Tester identifiants invalides, 400/401/403/404/500, serveur indisponible, réseau lent, mode hors ligne et session expirée.
- [ ] Vérifier le stockage SecureStore et le comportement de sauvegarde/restauration.
- [ ] Documenter données collectées/partagées, finalités, durée de conservation, demandes d’accès/suppression et fournisseurs tiers.
- [ ] Valider juridiquement le traitement des données scolaires et des mineurs pour les territoires de diffusion.
- [ ] Vérifier autorisations notifications, photos/fichiers, réseau et toute permission système réellement utilisée.

## Qualité et tests

- [x] TypeScript `tsc --noEmit` exécuté avec succès.
- [x] Configuration Expo vérifiée.
- [x] Manifeste Android fusionné vérifié.
- [x] Build APK Release réussi et signature inspectée; certificat observé = Android Debug (échec du critère de publication).
- [ ] Ajouter/exécuter tests unitaires et intégration pertinents.
- [ ] Ajouter/exécuter parcours E2E (Maestro ou équivalent) sur build release.
- [ ] Tester tous les écrans et états: chargement, vide, erreur, formulaire, pagination, modales.
- [ ] Tester rôles et accès refusés avec comptes de test dédiés.
- [ ] Tester FR/EN, Light/Dark, réduction animations, petites et grandes résolutions.
- [ ] Tester navigation rapide, clics multiples, rotation/orientation prise en charge, arrière-plan et redémarrage.
- [ ] Exécuter tests de régression après correction des anomalies.
- [ ] Vérifier mémoire, réactivité, tailles des listes et taille de l’application installée.
- [ ] Captures visuelles Android et iOS, avec configuration et appareils consignés.

## Navigation et Vie scolaire

- [x] BottomNavigation à cinq destinations : Accueil, Enfants, Vie scolaire, Messages et Profil; aucun onglet Paiements ajouté.
- [x] Paiements reste accessible depuis Home, Menu et le dossier de l’enfant; choix de l’enfant requis si plusieurs profils n’ont pas encore été sélectionnés.
- [x] Notes masquées dans les accès mobiles et requête API désactivée via le drapeau `MOBILE_FEATURES.grades`.
- [x] Le hub Vie scolaire conserve l’aperçu fourni par les données disponibles; aucun cours ou événement artificiel ajouté.
- [x] Le calendrier mensuel d’assiduité ne marque que les dates d’événements retournées; les jours sans données restent neutres.
- [ ] Valider en appareil les parcours Paiements et sélection enfant, le rendu Light/Dark, FR/EN, tailles responsive et navigation retour.
- [ ] Compléter les essais iOS, accessibilité et non-régression; l’émulateur Android doit être redémarré/réinstallé avant la capture, car les services d’entrée système étaient indisponibles.

## Go / No-Go final

- [ ] **GO Google Play** — uniquement après AAB de production signé, tests appareils, sécurité/confidentialité, métadonnées et déclarations vérifiés.
- [ ] **GO App Store** — uniquement après build Xcode/SDK requis, signature, TestFlight, politiques de confidentialité/suppression et métadonnées vérifiées.
- [x] Verdict actuel documenté dans `AUDIT_REPORT.md` : **NO GO / NO GO**.

### Références officielles (à reconsulter au dépôt)

- [Google Play — niveaux d’API requis](https://support.google.com/googleplay/android-developer/answer/11926878)
- [Apple — version Xcode / SDK minimum](https://developer.apple.com/support/upcoming-requirements/requirement-20260428a)
- [Apple — App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Apple — suppression de compte](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/)
- [Google Play — suppression de compte](https://support.google.com/googleplay/android-developer/answer/13327111)

## Phase 16.4 — Exercices et devoirs

- [ ] Valider les quatre endpoints avec un compte parent et un compte élève sur une recette autorisée.
- [ ] Vérifier les scopes utilisateur/école/année/inscription et changements de profil pendant les requêtes.
- [ ] Tester états zéro/une/plusieurs inscriptions, 401/403/404/timeout, et permissions serveur.
- [ ] Vérifier lecture seule et écriture de progression en recette uniquement, commentaire préservé/effacé et absence de double soumission.
- [ ] Parcourir Home → résumé → détail → retour; liste → détail → retour avec filtres/scroll; contrôler Android et iOS.
- [ ] Contrôler Light/Dark, FR/EN, textes agrandis et Safe Areas sur appareils.
- [ ] Ne pas activer le flag production avant tous les critères de docs/HOMEWORK_FINAL_VALIDATION.md et la clôture des risques P0.

## État de préparation consolidé — 14 décembre 2026

**NO GO Android, iOS et production.** L’export JS et les tests automatisés n’équivalent pas à un AAB signé, TestFlight ou test terrain. Expo Doctor 17/18 (synchronisation native restante); Gradle release local signé avec la configuration debug; 25 avis npm (0 critique, 3 élevés, 22 modérés); isolation backend et compte de review non validés en recette. Voir `docs/PRODUCTION_READINESS_REPORT.md` et `docs/RECETTE_FONCTIONNELLE.md`.

## Phase 15.1 — preuve de signature et configuration native

- [x] Retirer le fallback debug pour `buildTypes.release`; conserver le signing debug pour `debug`.
- [x] Vérifier profils EAS avec CLI compatible : development/preview internal, production store, credentials remote; devoirs et écritures off en production.
- [x] Confirmer app IDs Android/iOS concordants (`ma.campusflow.app`), versions lues EAS Android 9 / iOS 8 (ne pas modifier automatiquement).
- [x] Confirmer manifeste Android source main cleartext false, debug overlays isolés.
- [x] Ignorer credentials.json et ne pas inspecter/modifier les credentials.
- [ ] Fusion manifeste release et valider l’échec de signature locale sans credentials (SDK absent).
- [ ] Lire EAS credential metadata et confirmer la clé d’importation sans action generate/update/reset.
- [ ] Vérifier véritable AAB avec jarsigner/keytool et empreinte Play; AAB absent.
- [ ] Clore le risque P0 avant tout GO ou publication.

État Phase 15.1 : code de configuration corrigé, vérification native/artifact incomplète. Production reste NO GO.

## Phase 15.2 — sécurité API

- [x] Matrice des 18 routes v1 et contrôles par rôle/école/année/dossier documentée dans `docs/API_SECURITY_TEST_MATRIX.md` et rapport backend.
- [x] Tests locaux SQLite : session, compte inactif, rate limit, isolation parent/enfant, école/année, finance, assiduité, notes, messages et Homework.
- [x] Tests TypeScript et 13 suites mobiles passés.
- [ ] Recette HTTP authentifiée en préproduction isolée (deux écoles, profils Parent/Élève/staff fictifs) — P0 ouvert.
- [ ] Validation réelle de la concurrence `HomeworkProgress` sur MySQL isolé — infrastructure de test absente.
- [ ] Décider le périmètre API pour les profils staff : ne pas compter les masquages d’UI comme contrôle serveur.
- [ ] Vérifier l’absence de secrets dans les journaux de l’instance de recette et sa version exacte.

Phase 15.2 : validations locales terminées; **NO GO recette cible et production** tant que les lignes P0 et la vérification AAB Phase 15.1 ne sont pas levées.

## Phase 15.4 — recette fonctionnelle

- [ ] Android sur appareil/AVD avec Expo Go ou development build; ADB ne détecte aucun appareil et aucun AVD n’existe actuellement.
- [ ] iOS sur simulateur Xcode ou appareil; poste Windows sans Xcode/`xcrun`.
- [ ] Comptes Parent/Élève synthétiques et API préproduction isolée; n’utiliser pas `campusflow.ma` de production pour la recette.
- [ ] Parcours Light/Dark, FR/EN, responsive et accessibilité sur devices; aucune preuve réelle encore.
- [ ] AAB de distribution : l’APK local release présent est signé Android Debug, `versionCode=1`; artefact impropre à la validation Play.

137 scénarios × 2 plateformes : 274 BLOCKED, aucun résultat appareil déclaré PASS. Voir `MOBILE_FUNCTIONAL_ACCEPTANCE_REPORT.md` et `MOBILE_DEFECT_REGISTER.md`. Production NO GO; ne pas commencer Phase 15.5.

## Phase 15.4.0 — identité et assets natifs
- [x] Assets de marque, icônes adaptatives Android et ressources splash Light/Dark présents et référencés.
- [x] Contraste tokens et script d’assertion; exécuter le bilan final rapporté dans docs/BRAND_HARMONIZATION_REPORT.md.
- [ ] Build Android/iOS native installée puis vérification des icônes/splash et captures Light/Dark sur appareils.
- [ ] Validation utilisateur de l’identité avant reprise de Phase 15.4.
- Aucun AAB/EAS build, upload ou publication produit par cette phase.

## Complément recette appareil — 14 décembre 2026

- [x] AVD Android découvert et lancé; Expo Go affiche onboarding et Login en Light/Dark; preuves anonymes dans `docs/screenshots/phase-15.4/`.
- [x] Vérifier compilation locale d’un APK debug (ne vaut pas release).
- [ ] Reconnecter le dev-client natif à Metro; faire la recette native Android complète.
- [ ] Tester sur appareil Android physique et petites/tablettes tailles réelles.
- [ ] Recette iOS sur Xcode Simulator/device; aucun environnement iOS sur le poste actuel.
- [ ] Recette Parent/Élève avec API de test et comptes synthétiques; production non utilisée.
- [ ] Résoudre le contrôle Expo Doctor CNG avec stratégie approuvée; aucun prebuild réalisé.
- [ ] Lever les risques P0/P1 de sécurité, isolation API et signature release avant GO.

Les captures Expo Go ne prouvent pas l’apparence du splash ni de l’icône dans une release Play/TestFlight. Aucune publication ou build EAS n’a été lancé.


## Gestion des versions — 15 décembre 2026

- [x] Les stores ont été confirmés sans version soumise, d’après la confirmation du propriétaire du compte.
- [x] La version commerciale Expo et Android est `1.0.0`.
- [x] La version commerciale n’est pas auto-incrémentée par EAS. `appVersionSource: remote` et `autoIncrement: true` gèrent les compteurs de build.
- [x] Le code affiche une seule ligne dynamique au bas du Menu. Expo Go prend la version CampusFlow de `Constants.expoConfig.version`; les builds natifs utilisent `Application.nativeApplicationVersion` puis la configuration en fallback. Tests ciblés réussis.
- [x] Capture réelle du Menu dans Expo Go sur l’émulateur Android : une ligne centrée `CampusFlow V1.0.0`, archivée dans `docs/captures/version-footer-menu-android.png`.
- [ ] Vérifier le même rendu dans un binaire natif et relire les consoles des stores avant soumission. Les tests automatisés et la capture Expo Go ne remplacent pas ces validations.
- [ ] Le risque P0 de signature et les contrôles NO GO précédents restent ouverts.

## Vérification des stores et des versions — 15 décembre 2026

- [x] Métadonnées version commerciale et compteurs EAS vérifiés en lecture seule.
- [x] Déclaration du propriétaire reçue indiquant aucune version soumise à Google Play et aucune version/build dans App Store Connect.
- [ ] Relire directement Play Console et App Store Connect, puis vérifier le plus grand code téléversé avant soumission.
- [ ] Vérifier visuellement le footer en Expo Go et dans le prochain binaire natif autorisé.
- Le dernier AAB EAS recensé porte `versionName 0.1.0` / `versionCode 9`; la configuration actuelle annonce `1.0.0` et le prochain `versionCode` distant devrait être `10`. Les métadonnées iOS du prochain artefact restent à vérifier.

