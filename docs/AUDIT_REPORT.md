# CampusFlow — rapport d’audit initial de préparation aux stores

**Date :** 2026-12-07  
**Projet audité :** `C:\NDev\Projets\reactnative\manahij-app`  
**Plateformes :** React Native / Expo SDK 54, Android et iOS  
**Verdict actuel :** **NO GO Google Play** et **NO GO App Store**. Le build Android compile, mais l’APK local est signé avec la clé Android Debug. Aucun build iOS n’a été produit et les validations fonctionnelles, confidentialité et consoles stores restent ouvertes.

> Ce rapport est un état d’audit factuel, pas une attestation de conformité exhaustive. Les tests non exécutés sont explicitement distingués des résultats réussis.

## 1. Résumé exécutif

Le projet utilise Expo `~54.0.35`, React Native `0.81.5`, React `19.1.0` et TypeScript `~5.9.2`. La navigation est centralisée dans `src/MobileApp.tsx`; les composants globaux comprennent `AppLayout`, `AppHeader`, `BottomNavigation`, `CampusIcon`, `EmptyState` et `Shared`. Le thème et les traductions sont dans `src/theme.ts` et `src/i18n.tsx`.

Contrôles réussis dans cet environnement : `npm run typecheck`, `npx expo config --type public`, Gradle `:app:processReleaseMainManifest`, `:app:assembleRelease`, inspection du manifeste fusionné, vérification cryptographique APK v2 et lecture du `targetSdkVersion` dans l’APK.

Le dépôt `develop` contient des changements locaux staged et unstaged. Ils ont été conservés. Un fichier de session Kotlin temporaire apparaît comme ajouté à l’index puis supprimé dans l’arbre de travail après le build; il doit être examiné avant toute opération Git de nettoyage.

## 2. Architecture et périmètre inventorié

### Écrans déclarés dans `src/screens`

| Écran / fichier | Fonction visible ou périmètre |
|---|---|
| `AuthenticationScreen.tsx` | Connexion et paramètres serveur |
| `HomeScreen.tsx` | Accueil, accès rapides, aperçu scolaire |
| `MenuScreen.tsx` | Menu, apparence, langue, profil et navigation |
| `StudentsScreen.tsx` | Liste et sélection des élèves |
| `StudentFinanceScreen.tsx` | Dossier financier élève, reçus |
| `SchoolScreen.tsx` | Vie scolaire, emploi du temps, présences, notes, messages, transport |
| `FinanceScreen.tsx` | Finances et paiements |
| `ReportsScreen.tsx` | Rapports |
| `ProfileScreen.tsx` | Profil, changement de mot de passe, déconnexion |
| `OnboardingScreen.tsx` | Première configuration / introduction |

Les états d’application, routes logiques, gestion des appels API et affichage conditionnel sont aussi rendus dans `src/MobileApp.tsx`. L’inventaire ci-dessus est statique; l’exercice complet de chaque parcours et profil n’a pas été exécuté.

### Composants et services partagés inventoriés

`src/components/AppHeader.tsx`, `AppLayout.tsx`, `BottomNavigation.tsx`, `CampusIcon.tsx`, `EmptyState.tsx`, `SchoolHeroIllustration.tsx`, `Shared.tsx`; `src/api.ts`, `src/services/receiptPdf.ts`, `src/theme.ts`, `src/i18n.tsx`, `src/types.ts`, `src/utils.ts`.

## 3. Constats et anomalies

| ID | Criticité | Constat | État |
|---|---|---|---|
| A-01 | P0 | Le `buildTypes.release` de `android/app/build.gradle` référence `signingConfigs.debug`. L’APK a été confirmé signé par le certificat public « Android Debug ». Ne pas distribuer cette APK. | Ouvert — clé de production requise |
| A-02 | P0 | Build iOS / signature / TestFlight non vérifiés; la machine est Windows, Xcode ne peut pas être exécuté localement. | Ouvert — EAS macOS ou machine Apple requise |
| A-03 | P1 | CGU, politique de confidentialité, assistance et contact ne peuvent pas être vérifiés faute d’URL/coordonnées légitimes. | Ouvert — contenu propriétaire requis |
| A-04 | P1 | Suppression de compte et traitement des données scolaires doivent être conciliés avec les règles de rétention; endpoint et parcours mobile non vérifiés. | Ouvert — revue backend et métier requise |
| A-05 | P1 | Aucun script ni fichier de tests unitaires, intégration ou E2E n’a été trouvé dans l’inventaire. Les scénarios fonctionnels n’ont donc pas été exécutés. | Ouvert — stratégie de test à établir |
| A-06 | P1 | Aucun émulateur n’a été disponible : `adb` n’a pas pu démarrer dans les vérifications précédentes. Aucun test visuel Android/iOS ou captures n’est inclus. | Ouvert — appareil requis |
| A-07 | P1 | Les versions/SDK et dépendances sont compilables sur Android, mais `expo install --check` n’a pas pu valider le registre hors réseau. Les avis de dépréciation Kotlin/Gradle présents au build restent à trier. | À revoir |
| A-08 | P1 | Des fichiers source déjà modifiés sont présents staged et unstaged dans le worktree. Ils n’ont pas été écrasés dans cet audit; l’historique Git ne permet pas d’attribuer tous les changements à cette séance. | À préserver et examiner |
| A-09 | P2 | L’APK local pèse environ 98,6 MB. Vérifier la taille et le contenu du futur AAB signé de production, notamment le périmètre des architectures. | À optimiser/valider |
| A-10 | P2 | `versionCode` Android vaut 1 et `versionName` 0.1.0 dans le projet natif généré. Vérifier la source EAS/remote version avant toute soumission. | À vérifier |
| A-11 | P2 | L’interface expose les deux langues FR/EN, mais aucun parcours complet de changement de langue, thème, réduction de mouvement, clavier et petites résolutions n’a été exercé visuellement. | Tests appareils requis |

## 4. Résultats des vérifications exécutées

| Vérification | Résultat | Détail |
|---|---|---|
| `npm run typecheck` | Réussi | `tsc --noEmit`, code de sortie 0 |
| `npx expo config --type public` | Réussi | SDK 54, identifiants app, plugins et config exportés |
| `npm ls --depth=0` | Réussi | Dépendances directes présentes, aucune erreur de paquet signalée |
| Gradle `:app:processReleaseMainManifest` | Réussi | Manifeste release fusionné généré |
| Inspection manifeste fusionné | Réussi | Cleartext HTTP désactivé; permissions storage READ/WRITE et SYSTEM_ALERT_WINDOW absentes; VIBRATE demeure |
| Gradle `:app:assembleRelease` | Réussi | `BUILD SUCCESSFUL`, APK produit; avertissements de dépréciation Gradle/Kotlin |
| `apksigner verify --verbose --print-certs` | Réussi, mais publication bloquée | Signature v2 valide; certificat Android Debug |
| `aapt dump badging` | Réussi | package `ma.campusflow.app`, `targetSdkVersion 36`, `sdkVersion 24`, version native 1 / 0.1.0 |
| Suites unitaires/intégration/E2E | Non exécutées | Aucun script de test déclaré ni fichier de test trouvé |
| Tests fonctionnels / API / rôles | Non exécutés | Aucun backend de test et aucun scénario d’appareil vérifié |
| Tests UI Android/iOS, captures | Partiels | Menu et Profil lancés et comparés sur émulateur Android en thème clair et sombre; iOS et les autres écrans restent à vérifier |
| Build iOS / TestFlight | Non exécuté | Xcode/macOS et certificats indisponibles localement |
| Audit de vulnérabilités en ligne | Non exécuté | Accès registre/service externe non validé |

**Bilan des contrôles techniques exécutés lors de la vérification finale :** 8 validations réussies, 0 échec dans ce dernier passage; deux essais antérieurs de compilation native ont échoué sur le chemin NDK Windows avant la réussite avec une jonction locale. Ces validations ne remplacent pas les tests fonctionnels. **Tests automatisés du projet :** 0 exécuté. **Parcours et validations encore à faire :** voir la checklist ci-dessous.

## 5. Modifications prises en compte dans cet audit

Les changements techniques déjà présents et vérifiés incluent le refus du HTTP en production, des messages d’erreur API localisés, le retrait de permissions Android de stockage non requises, et les règles de sauvegarde SecureStore. Les fichiers source étaient déjà modifiés/staged; ce rapport ne les attribue pas tous comme changements créés pendant l’audit courant.

Cette séance a aussi harmonisé la carte utilisateur du Profil avec celle du Menu au moyen du composant partagé `src/components/UserProfileCard.tsx`. `src/screens/MenuScreen.tsx` et `src/screens/ProfileScreen.tsx` l’utilisent désormais; la carte du Profil n’affiche pas de chevron, l’identifiant figure dans les informations personnelles, et la mention de compte ainsi que l’avatar à initiales ont été retirés. Une traduction EN a été ajoutée dans `src/i18n.tsx`. Aucun contrat API ni règle métier n’a été modifié.

`npm run typecheck` et Gradle `:app:assembleRelease` ont réussi après les changements. La comparaison visuelle de Menu et Profil est réussie sur l’émulateur Android en modes clair et sombre. La validation iOS et l’audit des autres écrans restent ouverts.

À la suite de la demande de refonte globale, DESIGN_SYSTEM.md consigne les tokens observés sur Menu et les composants déjà disponibles. TASKS.md a reçu une checklist distincte de 25 lignes de contrôle par écran/composant, incluant les sous-pages réellement présentes de SchoolScreen. Shared.tsx expose maintenant AppCard, AppSectionTitle et AppDivider; Panel les compose, donc FinanceScreen, ReportsScreen et les panneaux SchoolScreen bénéficient de la primitive commune sans changement métier. Après ce changement, npm run typecheck et Gradle :app:assembleDebug réussissent. La migration graphique des autres composants et screens n’est pas encore terminée.

## 6. Conformité des stores — vérification documentaire

- **Google Play :** la page officielle indique qu’à partir du 31 août 2026, les nouvelles applications et mises à jour doivent cibler Android 16 / API 36 ou plus. L’APK compilé cible API 36, ce contrôle satisfait le seuil actuellement documenté. Confirmer à nouveau dans Play Console au moment du dépôt.
- **Apple :** depuis le 28 avril 2026, les uploads App Store Connect doivent être construits avec Xcode 26 ou ultérieur et un SDK iOS 26 ou ultérieur. Aucun artefact iOS n’a été construit ici; conformité non démontrée.
- **Confidentialité et compte :** Apple exige une politique de confidentialité accessible et des exigences de suppression si l’app propose la création de compte. Google exige également le parcours de suppression et les déclarations associées lorsque son champ d’application le couvre. Confirmer le modèle exact de création des comptes CampusFlow, les données conservées légalement et la procédure dans le backend avant de conclure.
- L’API cible et les règles de store ne garantissent pas l’approbation. Les fiches, déclarations de données, classement d’âge, compte reviewer, contenu légal, expérience mineurs et revue humaine restent à faire.

Références officielles consultées : [Google Play — target API](https://support.google.com/googleplay/android-developer/answer/11926878), [Apple — SDK minimum](https://developer.apple.com/support/upcoming-requirements/requirement-20260428a), [Apple — App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), [Apple — account deletion](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/), [Google Play — account deletion](https://support.google.com/googleplay/android-developer/answer/13327111).

## 7. Actions nécessaires avant soumission

1. Configurer une clé de signature Android de production via EAS/secret manager; retirer l’usage de la clé debug pour la release, reconstruire un AAB et vérifier le certificat.
2. Produire un build iOS avec Xcode 26+ / SDK iOS 26+, le signer et l’essayer sur appareil/TestFlight.
3. Fournir les URLs officielles de confidentialité, CGU, suppression de compte, aide et contact; vérifier les parcours dans l’app et les stores.
4. Auditer le backend Laravel/API et préciser les profils réellement autorisés dans l’app mobile.
5. Mettre en place/exécuter tests unitaires, intégration, E2E et scénarios erreurs/offline/session/rôles.
6. Installer sur émulateur et appareil physique; contrôler FR/EN, clair/sombre, tailles, clavier, Safe Areas, notifications, PDF/partage et captures.
7. Réviser les données enfants/mineurs, permissions iOS/Android, SDK tiers, manifests privacy, déclarations App Privacy/Data Safety et classement d’âge.
8. Confirmer les versions finales, métadonnées, captures, support, compte de revue, builds signés et contrôles des stores.
9. Résoudre et vérifier les changements staged/unstaged et le fichier de session Kotlin avant nettoyage/commit.

## 8. Verdict de publication

- **Google Play — NO GO.** Le target API 36 est confirmé et l’APK Release compile, mais seule la clé Android Debug signe l’APK; aucun AAB de production signé ni test sur appareil, déclarations Data Safety, fiches ou tests fonctionnels ne sont validés.
- **App Store — NO GO.** Aucun build iOS Xcode 26 / SDK iOS 26, signature, test TestFlight, politique/metadata App Store ou parcours de compte n’a été vérifié.

Le verdict devra être réévalué après les actions P0/P1 et les tests réels. Il n’est pas possible de garantir une acceptation dès la première soumission.




## Restructuration architecture — progression

La migration est progressive. Les documents d’audit, de tâches, de plan et de release sont rangés dans docs/; README.md et docs/ARCHITECTURE.md décrivent le dépôt et sa cible. Le client XMLHttpRequest conserve la même racine /api/v1, timeout, headers, erreurs et enveloppe; src/api.ts reste un barrel historique. Les types API sont partagés, les utilitaires sont répartis par responsabilité, l’i18n sépare le provider du dictionnaire anglais, les tokens de base sont dans src/theme/tokens.ts et les primitives finance sont dans src/shared/components/FinanceComponents.tsx. Aucun endpoint, contrat fonctionnel ou identifiant de publication n’a été modifié. Contrôles exécutés : npm run typecheck après chaque migration et npx expo config --type public; bundle Metro et build Android après restructuration complète restent requis.

## Responsive Design — contrôle du 2026-12-07

Un système responsive central est maintenant en place dans le thème : breakpoints compact/small/standard/large/tablet, marges/paddings, échelle typographique par paliers et tailles d’icônes adaptatives. Le wrapper partagé `Text` réduit les graisses 800/900 à 700, conserve `allowFontScaling` natif et augmente la hauteur de ligne avec `fontScale`. Le shell centre les contenus sur tablette; header, BottomNavigation, UserProfileCard et EmptyState adaptent leurs dimensions.

Contrôles réellement effectués : `npm run typecheck` et `npx expo export --platform android` réussis. Sur émulateur Android, l’accueil et la navigation ont été observés aux formats logiques 320×566 et 411×914; le format tablette 768×1024 montre le contenu centré et une grille sur trois colonnes; modes clair/sombre vérifiés sur l’accueil, sombre sur Menu; texte système 1.3 vérifié sur le hub. Résolution et taille de texte originales de l’émulateur restaurées.

Le ScrollView partagé est maintenant réinitialisé à chaque changement d’onglet/sous-page pour éviter l’ouverture d’un écran avec l’ancien offset. Contrôle visuel Android sombre confirmé sur Vie scolaire. La validation responsive demeure partielle : pas de test iOS, iPhone SE matériel, iPad, TalkBack/VoiceOver, matrice FR/EN complète, ni parcours visuel de tous les formulaires/modales/états. Les styles locaux des écrans restent à auditer. Voir RWD-01 dans `docs/TASKS.md`; ne pas interpréter ces contrôles ciblés comme une validation de toute l’application.

## Correction navigation et Vie scolaire — audit du 2026-12-07

La navigation définie par le code garde cinq destinations : Accueil, Enfants, Vie scolaire, Messages et Profil. Vie scolaire conserve le pictogramme graduation-cap. Le Menu et l’accueil ouvrent le module Paiements par la fiche financière de l’enfant; une sélection reste nécessaire lorsqu’une famille a plusieurs enfants et qu’aucun n’est encore choisi. La sélection déjà en mémoire est réutilisée et les chargements financiers/assiduité restent scindés par identifiant d’inscription.

Le masquage des notes est centralisé avec `MOBILE_FEATURES.grades = false`. L’accès Home et le hub Vie scolaire est retiré, la route d’apprentissage est protégée, et la requête backend de notes n’est plus envoyée. Le code du screen et les contrats/types restent en place; aucune modification du portail web n’a été effectuée. Les notifications mobiles actuellement implémentées concernent uniquement les nouveaux messages.

Le hub Vie scolaire garde son identification élève premium, ses accès emploi du temps/assiduité/transport conditionné à la permission, et son aperçu de jusqu’à trois cours récurrents ainsi que l’assiduité retournée. Le détail d’assiduité comporte maintenant une grille mensuelle avec marqueurs construits uniquement à partir des événements réellement retournés; les jours vides ne sont pas interprétés comme des présences. Les textes Home/onboarding n’annoncent plus les résultats masqués. La source ne fabrique pas de calendrier daté que l’API actuelle ne fournit pas.

Vérifications : `npm run typecheck`, `npx expo export --platform android` et `git diff --check` réussis après les derniers changements. Le contrôle visuel de ces modifications n’est pas validé : l’émulateur Android montrait encore l’ancien bundle, les services système d’entrée/activité étaient absents et le périphérique est maintenant hors ligne. Parcours Paiements, sélection élève, FR/EN, Light/Dark, iOS et tests fonctionnels restent requis; voir `NAV-SCH-01` dans `docs/TASKS.md`.

Limitation de données : l’API d’emploi du temps fournit un jour de semaine récurrent et les heures, mais aucune date de semaine ou zone horaire d’établissement. Une navigation de calendrier daté entre semaines n’est pas implémentée afin de ne pas afficher des dates ou états fictifs.

## Audit de centralisation UI — 10 décembre 2026

**Résultat du lot exécuté :** les tokens sont centralisés et les primitives partagées existent. Login et Profil consomment le footer commun; la section Account du Profil réutilise AppCard/AppListItem/AppDivider et demande une confirmation avant la déconnexion. Les composants financiers composent désormais les primitives tout en reprenant leurs styles de panneau et titres antérieurs.

**Tests réels :** `npx tsc --noEmit` réussi; `npx expo install --check` réussi; `npx expo-doctor` 16/18. Doctor signale un champ Android non conforme au schéma (`usesCleartextTraffic`) et des dossiers natifs non synchronisés automatiquement avec certaines propriétés Prebuild. Aucun fichier de configuration native n’a été modifié dans ce lot.

**À poursuivre :** migration/adaptation de chaque écran et sous-page; vérification visuelle en Light/Dark, français/anglais, petites/grandes tailles, Android/iOS; tests d’interactions d’appareils. `package.json` ne définit pas de scripts lint, unitaires ou E2E.

## Audit mobile UX — Phase 01 (10 décembre 2026)

Le rapport détaillé de l’état initial, avec les anomalies UX-01 à UX-17 (priorité, fichiers concernés, impact et solution), se trouve dans [`UX_AUDIT.md`](UX_AUDIT.md). Cette section actualise les vérifications faites à la date indiquée; elle complète l’audit historique de préparation aux stores ci-dessus sans remplacer les preuves anciennes.

### État initial de la Phase 01

- Architecture actuelle : Expo SDK 54, React Native 0.81.5, TypeScript strict; 86 fichiers sous `src`; navigation et orchestration dans `src/app/MobileApp.tsx` (710 lignes à la date du contrôle).
- Parent/élève : le code conditionne les accès et conserve une sélection globale durant la navigation; le profil scolaire propre d’un compte élève n’a pas de carte récapitulative dédiée. La capture antérieure peut provenir d’un build différent; aucune reproduction d’appareil n’a été faite ici.
- Vérifications : `npx tsc --noEmit` réussi; `npx expo install --check` réussi; `npx expo-doctor` 16/18, avec propriété `android.usesCleartextTraffic` non reconnue et avertissement de synchronisation Prebuild/natif.
- Lint/tests : aucun script déclaré; tests unitaires, E2E, API et accessibilité non exécutés.
- Signature Android : le fichier courant `android/app/build.gradle` assigne encore `signingConfigs.debug` au type release. Cette anomalie demeure bloquante pour un artefact local de publication jusqu’à vérification/correction de la signature release.

## Phase 02 — Design System (10 décembre 2026)

La Phase 02 a été explicitement validée après la Phase 01. `src/theme/tokens.ts` fournit maintenant les palettes sémantiques Light/Dark, une palette fonctionnelle pour dix domaines, les espacements et gaps normalisés, les rayons, les dimensions d’icônes/avatars/contrôles, les variantes typographiques et les paramètres de bordure/motion. Les API historiques de `src/theme.ts` restent compatibles.

### Migration et contrôle de contraste

Les palettes d’icônes Accueil/Menu, les couleurs de présence et calendrier, le module Élèves, le Profil et les accents de la carte financière sont raccordés aux fonctions du thème. Deux accents Light (Présences et Finances) ont été assombris car ils n’atteignaient pas 3:1 sur leur fond pastel; les nouveaux rapports sont respectivement 3,97:1 et 3,61:1. Les textes sémantiques de base dépassent 4,5:1; les rapports détaillés sont dans `DESIGN_SYSTEM.md`.

Avec la même mesure `rg -n '#[0-9A-Fa-f]{3,8}\b|rgba\(' src/components src/features -g '*.ts' -g '*.tsx`, les couleurs littérales passent de 138 lignes/208 occurrences à 30 lignes/44 occurrences. Les valeurs restantes sont principalement les couleurs blanches de marque, transparences décoratives, illustration et écrans à migrer pendant leurs phases propres; les remplacements ne sont pas faits à l’aveugle.

### Vérifications réelles et limites

- `npx tsc --noEmit` : réussi après les derniers changements.
- `npx expo install --check` : paquets conformes à la carte locale; sortie précise que l’environnement est hors ligne et que la validation distante est non fiable.
- `npx expo-doctor` : 15/18. Les alertes `android.usesCleartextTraffic` et projets natifs + Prebuild étaient déjà documentées; le troisième échec est une réponse inattendue du registre React Native Directory. Aucun fichier natif/configuration Expo n’a été modifié dans cette phase.
- `git diff --check` : réussi, avec avertissements habituels de conversion LF/CRLF.
- Aucun appareil ou émulateur n’a été inspecté, et aucun lint/test unitaires/E2E n’est configuré. La vérification visuelle Light/Dark Android/iOS reste à faire avant d’affirmer un résultat visuel complet.

La Phase 02 est limitée à la centralisation et à la migration ciblée du thème; les phases 03 à 15 ne sont pas commencées. Les anomalies P0 backend/signature et les alertes de configuration restent ouvertes.

La phase suivante portait sur les parcours de profils et états vides; son état actualisé après autorisation figure dans le rapport Phase 04 ci-dessous.

## Rapport — Phase 03 composants UI réutilisables (10 décembre 2026)

**Résultat :** le noyau transversal `AppPrimitives` est passé de 10 à 15 exports; cinq composants ont été ajoutés (`AppPasswordInput`, `AppSearchInput`, `AppTabs`, `AppChip`, `AppSection`) et `src/shared/components/index.ts` est devenu l’entrée publique. `AppText`, `AppButton`, `AppInput`, `AppCard`, `AppIconButton`, `AppAvatar`, `AppBadge`, `AppDivider`, `AppListItem` et `AppSectionTitle` ont été étendus/standardisés selon les tokens Phase 02.

**Écrans raccordés :** Profil, Menu, Élèves, Messages; les assemblages partagés finance/rapports utilisent maintenant les couleurs sémantiques dynamiques. Les actions, filtres, validations, navigation, traductions et appels API conservent leurs valeurs et callbacks existants. Aucune dépendance, route, permission, rôle, configuration native ou donnée n’a été ajoutée ou modifiée.

**Données de réalisation :** 6 screens/domaines consommant les primitives; 5 primitives créées; aucun fichier supprimé; aucune dépendance ajoutée. Structures locales de recherche Élèves, champs password du Profil et filtres Messages remplacées par les primitives communes. `AppFooter`, `CampusIcon`, `EmptyState`, Skeletons et `SchoolProfileCard` ont été réutilisés/conservés.

**Contrôles :** TypeScript réussi; Expo install check réussi; Expo Doctor 16/18 (les deux erreurs sont les problèmes de configuration déjà documentés); bundles JS Android et iOS exportés avec succès à 1009 modules chacun; `git diff --check` réussi. La mesure de couleurs utilise le même périmètre que Phase 02 : 30 lignes / 44 occurrences, sans hausse. Sorties d’export isolées sous `.expo/phase03-export-android` et `ios`; le `dist/` préexistant n’a pas été remplacé.

**Limitations :** aucune revue d’appareil/émulateur n’a été exécutée; états Light/Dark, FR/EN, clavier et tailles physiques restent à examiner visuellement. Aucun test UI unitaire/E2E ou lint n’est déclaré dans le projet. Phase 03 est terminée techniquement; l’état de Phase 04 est documenté ci-dessous.

## Rapport — Phase 04 profils (10 décembre 2026)

### Réalisations

- La sélection d’un dossier élève est centralisée et choisit automatiquement uniquement si un seul dossier autorisé est renvoyé. Les multi-inscriptions parent nécessitent un choix; plusieurs dossiers sur un compte élève sont présentés comme une ambiguïté à faire corriger par l’établissement.
- Le profil élève reçoit une carte scolaire dédiée. Les routes « Mes enfants » sont réservées aux parents; les parcours de scolarité et paiements utilisent la sélection globale.
- Les états parent sans enfant, élève sans dossier, élève ambigu, rôle mobile non pris en charge, année manquante et erreur de chargement sont différenciés. Le retry apparaît sur erreur; l’assistance s’ouvre uniquement depuis l’URL HTTPS officielle configurée.
- Les données affichées sont filtrées par le scope utilisateur/établissement/année; absence d’année et profil non supporté empêchent les requêtes de données scolaires; déconnexion purge les états liés au compte.

### Vérifications et limites

- `npx tsc --noEmit` a réussi après intégration.
- Dix assertions isolées sur les rôles `parent`, `student`, rôle non pris en charge, rôle mixte, zéro/une/plusieurs inscriptions ont réussi. Ce test ne simule ni API ni écran.
- Pas d’accès serveur, de compte réel, de capture ou de test tactile Android/iOS pendant cette phase. Les parcours de profils et les erreurs réelles restent à tester avant de marquer la phase entièrement vérifiée.
- Aucun changement backend, endpoint, permission, règle métier, configuration Expo/native ni donnée n’a été effectué.

## Phase 05 — résultat technique (10 décembre 2026)

Implémentés : routes typées et gardées, pile de navigation, BottomNavigation synchronisée, PageHeader partagé, Menu sans destination active, Retour Android et restauration de position.

Vérifié : npm run typecheck; npx expo install --check; git diff --check; 25 assertions persistées dans src/navigation/verify-navigation.cjs couvrent destinations, correspondance onglets, parent/élève, permission Transport et flag Notes; commande npm run test:navigation.

À vérifier avant clôture : essais tactiles/visuels Light/Dark. Exports Metro Android/iOS réussis. Expo Doctor : 15/18; deux alertes préexistantes de configuration et une réponse inattendue du registre React Native Directory. Les contrôles API/appareil de Phase 04 restent ouverts. Aucun contrat API ni rôle métier n’a changé; les changements Git préexistants sont préservés.

## Rapport Phase 06 — Authentification et gestion de session (10 décembre 2026)

### Changements

- `AuthenticationScreen.tsx` réutilise `AppInput`, `AppIconButton`, `AppButton` et le footer partagé tout en gardant le design Login validé.
- Les champs obligatoires présentent les erreurs au bon endroit. Les identifiants restent libres (email, nom utilisateur ou identifiant scolaire); le mot de passe n’est pas transformé ni persisté.
- Les erreurs API sont classées en messages connus FR/EN sans afficher le texte technique brut. Le 403 n’entraîne pas une déconnexion générale.
- Thème/langue sont restaurés avant l’interface; la session existante est vérifiée. Réseau/403 conserve le jeton; 401 l’invalide.
- La déconnexion vide localement utilisateur, données scolaires/financières/messages, champs sensibles et navigation avant de tenter la révocation API sans bloquer. Les opérations async vérifient la génération de session; les 401 multiples sont dédupliqués.
- Privacy Policy reste centralisée dans `config/legalLinks.ts`/`AppFooter`; l’année du footer et la version Profil restent dynamiques.

### Fichiers

Créés : `src/features/auth/authenticationRules.ts`, `src/features/auth/verify-auth.cjs`.

Modifiés : `src/features/auth/screens/AuthenticationScreen.tsx`, `src/shared/components/AppPrimitives.tsx`, `src/app/MobileApp.tsx`, `src/i18n/translations/en.ts`, `package.json` et les documents Phase 06. Aucun fichier supprimé. Aucun endpoint, payload, rôle, permission, dépendance, configuration native ou signature modifié. Changements Git staged/unstaged antérieurs conservés; pas de commit/push.

### Tests et limites

- `npm run typecheck` réussi.
- `npm run test:auth` : 14 assertions passées.
- `npm run test:navigation` : 25 assertions passées.
- `npx expo install --check` : dépendances à jour.
- `npx expo-doctor` : 15/18; `android.usesCleartextTraffic` non reconnu, propriétés Prebuild avec dossiers natifs non synchronisées, réponse inattendue du registre React Native Directory.
- `npx expo export --platform android` et `ios` : bundles JS réussis, 1013 modules par plateforme; ce n’est pas un build natif.
- `git diff --check` sans erreur de whitespace; avertissements LF/CRLF uniquement.
- Aucun appareil, capture, authentification backend de test, test E2E ou build natif. AUTH-01..27, clavier, SecureStore, accessibilité, Light/Dark et FR/EN sur appareil restent à faire. Phase 06 demeure 🧪; Phase 07 implémentée; validation utilisateur et contrôle terrain en attente.

## Phase 07 — HomeScreen et tableau de bord intelligent

Implémentation réalisée à partir des données/contextes déjà chargés. Le tableau personnalise l’accueil pour parent/élève, masque l’aperçu de cours sans inscription active, sépare les absences justifiées/non justifiées, garde les données valides si un retry échoue et fournit un retry ciblé par bloc. Emploi du temps et messages se rendent indépendamment. Aucun endpoint, contrat ou paquet n’a été ajouté.

### Phase 07 — résultats de vérification

- TypeScript, `test:home` (22 assertions), `test:auth` (14 assertions), `test:navigation` (25 contrôles) et `git diff --check` : réussis.
- `expo install --check` : dépendances à jour. Exports JavaScript Android/iOS : réussis; ce ne sont pas des builds natifs.
- Expo Doctor : 16/18 contrôles réussis. Les deux alertes portent sur `android.usesCleartextTraffic` et les propriétés natives non synchronisées avec les dossiers `android/ios`; la configuration n’a pas été modifiée dans cette phase.
- L’export Android simultané initial a buté sur un verrou du dossier `dist`; les exports Android et iOS relancés séquentiellement dans des dossiers séparés réussissent.
- `adb devices` ne détecte aucun appareil. Validation visuelle et test avec API authentifiée restent à effectuer; exports JS ne sont pas des builds natifs.
- Les alertes Doctor, la signature Android et l’audit des autorisations backend restent ouverts; aucune configuration native ou règle d’accès n’a été modifiée en Phase 07.


Phase 07 : les erreurs affichent une action de relance propre à chaque bloc (emploi du temps, assiduité, finances, messages). Cela remplace la limitation de rafraîchissement global mentionnée dans la première note UX.

## Correctif Phase 06 — thème Login

**Anomalie et cause confirmée :** `LoginScreen` déclarait `darkMode` facultatif et le remplaçait par `false`; son appel depuis `MobileApp` omettait cette prop. Le thème racine restauré continuait à gouverner Home et les écrans connectés, tandis que Login restait Light. L’onboarding avait également un défaut Light facultatif.

**Correction :** le thème racine est maintenant transmis explicitement au Login et à l’onboarding. La préférence explicite reste persistée indépendamment de la session; sans préférence, l’application suit le système. Le StatusBar au démarrage utilise aussi la valeur racine. Aucun contrat métier, API ou réglage natif n’a été modifié.

**Résultats :** `npm run typecheck`, `npm run test:auth` (14 assertions), `npm run test:navigation` (25), `node src/app/verify-theme.cjs` (11 assertions ciblées) et `git diff --check` réussis. `adb devices` n’a pas pu s’exécuter car la commande ADB n’est pas disponible; aucune validation visuelle appareil/émulateur n’est déclarée.

**Limite SplashScreen :** l’écran natif précède l’exécution JavaScript et ne peut pas lire la préférence AsyncStorage à cet instant. Ses ressources/couleurs éventuelles sont donc pilotées par la configuration native/système; elles n’ont pas été modifiées dans ce correctif, conformément au périmètre. Le premier écran interactif (Login, réglages ou onboarding) attend la restauration de la préférence; le squelette d’attente reste non interactif.

## Phase 08 — Vie scolaire, planning et assiduité (11 décembre 2026)

| Domaine | Constat traité | Impact | Vérification | État restant |
|---|---|---|---|---|
| Planning | Statuts et semaines datées inférés malgré une API récurrente | Risque d’information trompeuse | Source revue, tests de tri/temps | Validation UI et API terrain |
| Assiduité | Calendrier non sélectionnable et métriques sans absences non justifiées | Consultation incomplète | 24 assertions ciblées | Vérifier avec jeu API réel et accessibilité |
| Transport | Appel séquentiel et erreurs absorbées dans le chargement scolaire | Retarde les autres cartes, erreur masquée | Scope/permission/retry testés statiquement; TypeScript | Erreurs HTTP réelles sur appareil |
| Profils | Sélecteur planning distinct de la sélection globale | Risque de divergence entre écrans | Réutilisation `SchoolProfileCard` | Parcours multi-enfants terrain |

**État technique :** typecheck, 24 assertions scolaires, Auth 14, Navigation 25, Home 22, Expo install check, diff check réussis. Expo Doctor/exports en cours à la date du présent rapport; ne pas revendiquer rendu visuel ni validation sur appareil. Les limites exactes du contrat API sont documentées dans `TASKS.md`.

### Vérifications techniques finales Phase 08

Les exports Metro Android/iOS ont réussi à 1015 modules; ils ne constituent pas des builds natifs. TypeScript et toutes les suites ciblées ont réussi (School 24, Auth 14, Navigation 25, Home 22). Expo Doctor : 16/18; deux alertes préexistantes de schéma/configuration native, non corrigées car hors périmètre explicitement protégé. `git diff --check` sans erreur de whitespace (seulement avertissements LF/CRLF). Les captures, parcours API authentifié, TalkBack/VoiceOver et rendu réel Android/iOS restent à effectuer sur appareil.

## Phase 08.1 — Résultats de consolidation (11 décembre 2026)

**Anomalies corrigées :** portées incohérentes entre réponses d’assiduité et contexte courant; risque d’afficher des résultats périmés; classification trop permissive des statuts; calcul agrégé de durée potentiellement trompeur pour des plages chevauchantes, y compris des chevauchements imbriqués; parsing permissif de dates calendaires.

**Contrôles :** 12 scénarios de régression ajoutés pour dates, années bissextiles, horaires manquants, plages valides/invalides, chevauchements, statuts exacts et événements multiples du même jour. TypeScript et suites ciblées documentés dans le rapport de réalisation.

**Limites :** aucune validation visuelle sur Android/iOS ni requête API authentifiée n’est revendiquée; les deux alertes Expo Doctor antérieures restent hors périmètre. Aucun endpoint, rôle, permission, contrat, feature flag ou configuration native n’a été modifié.

### Vérification finale Phase 08.1 — 11 décembre 2026

- `npm run typecheck` : réussi après toutes les corrections.
- `npm run test:school` : réussi, avec 12 scénarios Phase 08.1 et les assertions statiques de portées/permissions/états.
- `npm run test:home` : 22 contrôles réussis; `npm run test:auth` : 14; `npm run test:navigation` : 25.
- Exports `npx expo export --platform android` et `--platform ios` : réussis, 1015 modules chacun. Ce sont des bundles JS, pas des builds natifs.
- `npx expo install --check` : dépendances déclarées à jour selon la carte Expo locale; le réseau étant désactivé, la comparaison avec les versions publiées n’a pas pu être confirmée.
- `npx expo-doctor` : 16/18. Les deux anomalies préexistantes restent : `android.usesCleartextTraffic` hors schéma Expo et dossiers Android/iOS natifs non synchronisés avec les propriétés Prebuild. Pas de changement de configuration native.
- `git diff --check` : aucune erreur de whitespace; avertissements de conversion LF/CRLF seulement.
- Validation visuelle/appareil, VoiceOver/TalkBack et API authentifiée : non exécutées dans cette session; elles restent ouvertes et ne sont pas revendiquées.


## Phase 09 — Finance et paiements (2026-12-11)

- **Statut :** 🧪 Implémentation et tests techniques en cours; revue visuelle sur appareil et validation API avec données réelles restent à faire.
- **Périmètre modifié :** synthèse et mensualités du dossier élève, filtres, détails de factures, historique, gestion d’erreur/réessai et cohérence Light/Dark.
- **Règles préservées :** aucune modification de route ou contrat API; seuls les mois associés à une facture émise apparaissent; une échéance est déterminée par `due_on`, jamais par la date de paiement; aucun paiement n’est attribué à un mois sans association explicite du serveur; les montants de synthèse restent ceux de l’API.
- **Fichiers Finance :** `src/features/finance/monthlyPayments.ts`, `src/features/finance/screens/StudentFinanceScreen.tsx`, `src/features/finance/verify-finance.cjs`, `src/app/MobileApp.tsx`, `src/i18n/translations/en.ts`, `package.json`.
- **Vérifications :** `npm run test:finance` (16 assertions) et `npm run typecheck` réussis; tests de non-régression et exports Expo à exécuter avant clôture.
- **Limites ouvertes :** les règlements ne portent pas d’association de facture/période dans le contrat mobile documenté; tests de l’API réelle et captures Light/Dark sur appareil indisponibles dans cette étape. Ne pas lancer Phase 10 avant validation de Phase 09.

### Résultats de validation Phase 09 — 2026-12-11

- ✅ `npm run typecheck`.
- ✅ `npm run test:finance` — 15 assertions, dont filtre « À payer », dates d’échéance et mois civils traversant deux années.
- ✅ `npm run test:school`, `npm run test:home`, `npm run test:auth`, `npm run test:navigation`.
- ✅ `npx expo export --platform android` et `npx expo export --platform ios` — 1 015 modules chacun.
- ✅ `git diff --check` — aucune erreur; seuls les avertissements de conversion LF/CRLF configurés par Git apparaissent.
- ⏳ Capture et parcours visuels Light/Dark, tests d’API authentifiés et vérification sur appareil restent requis pour passer le statut à terminé.
## Phase 10 — Audit Messages et notifications (2026-12-11)

| Anomalie | Priorité | Fichiers | Impact / solution | État |
|---|---|---|---|---|
| Recherche non disponible et pagination peu explicite | P2 | `MessagesScreen.tsx`, `messages.utils.ts` | Recherche locale sans promesse serveur; signaler la portée chargée et offrir charger la suite | Corrigé, 33 assertions et TypeScript passés |
| Erreurs de filtre pouvant remplacer prématurément la liste | P1 | `MobileApp.tsx`, `MessagesScreen.tsx` | Conserver le filtre/lignes antérieurs et proposer réessai | Garde implémentée et vérifiée |
| Badges plafonnés différemment entre surfaces | P1 | `AppHeader.tsx`, `BottomNavigation.tsx`, `MenuScreen.tsx` | Formatter partagé, zéro caché, 99+ | Corrigé et testé |
| Destination de notification insuffisamment bornée | P1 | `MobileApp.tsx` | Valider `destination`, token/profil et établissement autorisé | Corrigé/testé statiquement |
| API sans lecture, marquage lu, pièce jointe ou boîte de notifications | P1 | `src/features/school/services/schoolApi.ts` | Ajouter ces capacités uniquement côté serveur avec contrat explicite avant toute UI correspondante | Ouvert, hors périmètre Phase 10 mobile |
| Validation terrain Light/Dark, FR/EN et lecteur d’écran indisponible | P2 | Messages / appareil | Parcours sur appareil et API authentifiée, iOS/Android | Ouvert |

**Contrôles :** TypeScript; `test:messages` 32; Auth 14; Navigation 25; Home 22; School (12 régressions Phase 08.1); Finance 16; Expo install-check; export Expo JavaScript Android/iOS réussis. Expo Doctor 15/18, avec deux anomalies de configuration et une réponse inattendue du catalogue React Native. La vérification visuelle/API sur appareil n’est pas revendiquée.

## Audit Phase 11 — Profil et Account (2026-12-11)

| ID | Priorité | Observation | Résultat |
|---|---|---|---|
| PROFILE-11-01 | P1 | Section personnelle auparavant absente; risque de confusion entre rôle parent et élève | Ajout d’un libellé de type de compte issu du résolveur central et de l’e-mail API s’il existe; aucun rôle déduit des champs libres |
| PROFILE-11-02 | P1 | Informations potentiellement redondantes/sensibles | Carte Menu partagée conserve nom/photo/établissement; panneau n’affiche pas username/ID/permissions/token ni établissement dupliqué; aucun téléphone fictif |
| PROFILE-11-03 | P1 | Actions Account et lien légal doivent rester vérifiables | Deux actions uniquement; URL privacy via helper HTTPS central; URL absente/invalide non interactive |
| PROFILE-11-04 | P1 | Déconnexion et préférences doivent rester indépendantes | Handler local sécurisé existant confirmé; SecureStore/data/routes nettoyés avant révocation non bloquante; préférences thème/langue non supprimées |
| PROFILE-11-05 | P2 | Version peut différer de la version installée | Footer partagé lit version native puis Expo, sans valeur codée en dur |
| PROFILE-11-06 | P2 | Vérification de rendu réel non disponible dans l’environnement | Light/Dark, langues, grands textes, lecteurs d’écran et API authentifiée restent à valider sur appareils |

**Contrôles :** TypeScript; profil 27; messages 33; finance 16; school/home/auth/navigation; thème 11; Expo install-check; exports JS Android/iOS; Expo Doctor 16/18 (deux alertes de config native). Pas de contrôle appareil/API réelle revendiqué.
## Rapport Phase 12 — États d’interface, Skeletons et animations (2026-12-11)

- **Audit initial :** Shimmer 1 600 ms, palettes Light/Dark, Skeletons spécifiques et conservation partielle à l’actualisation déjà présents. Erreurs hétérogènes et listeners Reduce Motion dispersés. Pas de détecteur réseau fiable.
- **Réalisé :** fournisseur Reduce Motion unique; suspension animations inutiles; EmptyState sémantique; états Loading/Error/Offline contrôlés; erreurs/retry harmonisés; squelettes d’écran préservés.
- **Créés :** FeedbackStates.tsx, useMotionPreferences.tsx, feedback.ts; alias AppEmptyState maintient la compatibilité.
- **Confirmation/Toast :** confirmation native maintenue; aucun feedback fictif ou délai.
- **Mesures :** Shimmer 1 600 ms et fade 180 ms; pas de profilage FPS ou rendu effectué.
- **Contrôles :** TypeScript; feedback 33; Messages 33; Profile 27; Finance 16; School (régressions 08.1); Home 22; Auth 14; Navigation 25; thème 11; Expo install-check; Expo Doctor 16/18 (2 alertes natives préexistantes); diff check.
- **Limites :** exports Expo à consigner; revue visuelle Light/Dark FR/EN, TalkBack/VoiceOver, tailles de texte, API authentifiée et animations sur appareil ouvertes; adb/simulateur iOS absents. P0 autorisations serveur hors périmètre. Phase 13 non commencée.
- Aucun endpoint, rôle, permission, donnée persistante, config native, commit, push, build natif ou publication modifié/effectué.
**Exports finaux :** bundles JavaScript Expo Android et iOS réussis, 1 020 modules par plateforme. Cela ne constitue pas un build natif ni une validation de rendu.

## Rapport Phase 13 — performance, API et sécurité (11 décembre 2026)

- Le client XHR garde le timeout de 25 s, ajoute AbortSignal et distingue annulation, timeout et erreurs HTTP; les lectures dépendantes d’un scope sont interrompues lors du changement de contexte. Guards tardifs conservés.
- Le garde HTTPS est exécuté avant toute restauration de session persistée. SecureStore/AsyncStorage, secrets/logs et absence de cache de données sensibles ont été audités.
- TypeScript, test API client 11 assertions, tests School/Messages/Auth et exports Android/iOS (1 020 modules) réussissent.
- Exports : Android 3 137 636 octets (avant 3 133 541); iOS 3 125 132 (avant 3 121 028). Cela ajoute ~4.1 KB de code; aucune amélioration de performance ou taille n’est revendiquée. Démarrage, FPS, mémoire, trafic et taille native restent non mesurés.
- npm audit production arbre : 26 avis (1 critique, 3 élevés, 22 modérés), plusieurs transitifs d’outillage/build. Aucune mise à jour automatique car des fixes npm proposés rétrogradent Expo ou sautent une version majeure RN. Deux anomalies Expo Doctor existantes persistent.
- P0 ouverts : vérifier autorisations/isolation tenant/élève sur API Laravel de test; vérifier la signature de l’AAB EAS publié. Le release Gradle local utilise debug signing et aucun changement natif/signature n’a été fait.
- Protocole de test backend, inventaire stockage et risques détaillés dans `docs/SECURITY_AUDIT.md`; measurements et décisions cache/retry dans `docs/PERFORMANCE_REPORT.md`.


## Mise à jour — Phase 16.3 mobile

Homework mobile est implémenté sous Vie scolaire avec routes protégées, droits de suivi pilotés par serveur et flags non-production. Typecheck, toutes les suites existantes, 59 assertions homework, expo install check, exports JS Android/iOS et checks Git sont validés. Expo Doctor reste à 16/18 pour deux alertes de configuration décrites dans le rapport détaillé. L’absence d’API de recette authentifiée et d’essai appareil signifie que les routes, autorisations serveur et rendus ne sont pas validés en situation. Production et écritures restent désactivées. Les risques P0 existants (isolation backend, signature release, vulnérabilités) restent ouverts. Rapport : docs/HOMEWORK_MOBILE_IMPLEMENTATION.md.

## Mise à jour — Phase 16.4 (13 décembre 2026)

Le résumé de devoirs est intégré à Home et partagé avec la liste via HomeworkSummaryCard et l’état scope-aware de MobileApp. L’appel summary est unique, protégé par feature flag, sélection, session et scope; les compteurs ne sont pas dérivés de la page paginée. Les contrôles automatisés finaux, exports et recette terrain figurent dans docs/HOMEWORK_FINAL_VALIDATION.md. Les risques P0 et le NO GO production restent ouverts; aucune configuration prod ou backend n’a été modifiée.

## Consolidation finale — 14 décembre 2026

- Suites mobile relancées avant les mises à jour npm; les résultats post-correction sont donnés dans `docs/PRODUCTION_READINESS_REPORT.md` après leur exécution finale.
- Champ Expo `android.usesCleartextTraffic` retiré du fichier app config, manifest principal Android toujours `false`; Expo Doctor 17/18, configuration native existante encore non synchronisée.
- `npm audit fix` non-force a supprimé l’avis critique; reste 25 avis (3 élevés, 22 modérés). Aucun changement majeur forcé.
- Production et distribution NO GO : debug signing dans la configuration Gradle `release`, isolation backend et certificats AAB non prouvés, recette appareils/stores incomplète.
- État complet, risques et phases non commencées : `docs/FINAL_PROJECT_STATUS.md` et `docs/PRODUCTION_READINESS_REPORT.md`.

## Phase 15.1 — audit natif/signature (14 décembre 2026)

Le fallback Gradle `release -> debug` a été supprimé; la variante release requiert une config release distincte. EAS config localement résolu indique `credentialsSource=remote`; cela ne prouve pas l’identité de la clé distante. Le manifeste source main interdit cleartext; debug/debugOptimized ont des exceptions limitées. Les IDs Android/iOS sont `ma.campusflow.app`; version Expo 0.1.0, versionCode local 1, EAS distant Android 9 / iOS 8. Android SDK absent, fusion release non vérifiée, AAB absent, aucun certificat inspecté. P0 signature non résolu. Rapport : `docs/NATIVE_CONFIGURATION_REPORT.md` et `docs/ANDROID_SIGNING_VALIDATION.md`.

## Phase 15.4.0 — harmonisation de marque verte (14 décembre 2026)

L’identité mobile, les assets, les tokens Light/Dark et les rapports sont mis à jour. Les contrôles locaux réussis : typecheck, 13 suites, Expo install-check, exports JavaScript Android/iOS. Expo Doctor reste à 17/18 (configuration native Expo non synchronisée); audit npm : 23 (0 critique, 2 élevés, 21 modérés). Aucun appareil ADB connecté; rendu natif Light/Dark non vérifié sur appareil. L’index Git comporte du staging partiel de fichiers de cette intervention, conservé après blocage du contrôle automatique sur une réinitialisation globale. Aucun commit/push/build/déploiement. Références : `docs/BRAND_HARMONIZATION_REPORT.md`, `docs/BRAND_ASSETS_INVENTORY.md`.
