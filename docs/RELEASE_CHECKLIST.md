# CampusFlow — checklist de mise en production

**État au 2026-12-07 : NO GO sur iOS et Android.** Utiliser cette checklist comme registre de préparation; ne cocher que les vérifications réellement effectuées.

## Projet et configuration

- [x] Application Expo / React Native identifiée; configuration publique Expo valide.
- [x] `npm run typecheck` passe.
- [ ] Revue des modifications staged/unstaged et attribution avant commit.
- [ ] Dépendances vérifiées avec `expo install --check` dans un environnement réseau fiable.
- [ ] Audit `npm audit`/SBOM des dépendances et plan de correction documenté.
- [ ] Version de sortie, `versionCode`, `versionName`, EAS remote version et notes de version confirmés.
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
