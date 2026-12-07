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
