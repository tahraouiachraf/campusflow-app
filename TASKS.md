## État courant — 14 décembre 2026

- Phases 01–14 et 16.1–16.4 : réalisation technique documentée; la validation terrain reste séparée.
- Phase 15 non clôturée. P0 isolation backend et certificat AAB; P1 vulnérabilités npm, appareils/API/store.
- Production, Android et iOS : NO GO. Phases 17–21 non commencées.
- TypeScript, 13 suites, Expo install-check et exports JS Android/iOS réussis après les mises à jour compatibles et la déduplication.
- Expo Doctor 17/18. Npm audit après installation du splash : 23 avis (0 critique, 2 élevés, 21 modérés).
- L’index Git contient des ressources staged pendant l’intervention; aucun commit, push, build cloud ou publication.
- Rapports consolidés : docs/FINAL_PROJECT_STATUS.md, docs/PRODUCTION_READINESS_REPORT.md et docs/RECETTE_FONCTIONNELLE.md.

---
# Suivi des phases CampusFlow

Le suivi détaillé et les critères des 15 phases sont dans [docs/TASKS.md](docs/TASKS.md). Le rapport UX initial est dans [docs/UX_AUDIT.md](docs/UX_AUDIT.md); le rapport général et l’état initial Expo sont dans [docs/AUDIT_REPORT.md](docs/AUDIT_REPORT.md).

## État actuel

- 🧪 Phase 16.4 — Intégration Accueil et synchronisation implémentées; suites, typecheck et exports JS validés. Expo Doctor conserve 2 alertes préexistantes. Recette appareil/API et production non validées. Voir le détail en fin de fichier.

- ✅ Phases 01 à 12 — implémentées et vérifiées techniquement; contrôles terrain, backend, accessibilité et stores conservent leurs statuts ouverts décrits plus bas.
- 🧪 Phase 13 — annulation des GET obsolètes, timeout/erreurs centralisés, garde HTTPS restauration, audits performance et sécurité; tests/exports terminés, P0 backend et signature à confirmer.
- ⏳ Phases 14 et 15 — non commencées.

**Progression par phases :** Phases 01–12 réalisées; Phase 13 implémentée et en validation finale (P0 externes ouverts); Phases 14–15 en attente. Aucun pourcentage global n’est déclaré tant que les validations terrain et production restent ouvertes.

**Dernière étape réalisée :** Phase 13 — client HTTP annulable, garde HTTPS à la restauration, tests et exports Android/iOS.
**Étape en cours :** finalisation documentaire Phase 13; aucune donnée backend ou interface de production testée.
**Prochaine action :** revoir le rapport Phase 13 et attendre validation explicite avant Phase 14.
**Limites :** Expo Doctor 16/18 (schéma `android.usesCleartextTraffic` et propriétés natives non synchronisées); `adb` absent. Autorisations backend et signature release locale/EAS restent des P0 ouverts; npm audit signale 1 critique, 3 élevés et 22 modérés dans l’arbre calculé.

Les constats détaillés, priorités, impacts, fichiers et solutions figurent dans `docs/UX_AUDIT.md`.

### Phase 04 — Profils et expérience utilisateur (10 décembre 2026)

- [x] **PROFILE-04-01** — Résoudre uniquement les rôles mobiles `parent` et `student`; profils inconnus ou mixtes limités à un état non pris en charge.
- [x] **PROFILE-04-02** — Sélection automatique uniquement lorsqu’un seul dossier API autorisé est disponible; plusieurs dossiers nécessitent un choix explicite et un compte élève avec plusieurs dossiers reste ambigu.
- [x] **PROFILE-04-03** — Afficher au compte élève son propre profil scolaire; masquer « Mes enfants » dans Menu/navigation élève et éviter le message parent « Aucun enfant lié ».
- [x] **PROFILE-04-04** — Différencier zéro dossier, profil élève ambigu, année scolaire absente, erreur API et chargement; afficher une action Réessayer ou assistance officielle lorsque configurée.
- [x] **PROFILE-04-05** — Synchroniser la sélection entre Accueil, Vie scolaire, présence, planning et paiements; vider les données scolarité/messages lors de la déconnexion et isoler le contenu par utilisateur/établissement/année.
- [ ] **PROFILE-04-06** — Vérifier les scénarios sur l’API réelle et sur Android/iOS (parent zéro/un/plusieurs enfants, élève unique/ambigu, changement d’école, erreurs, déconnexion); aucun accès appareil/API de compte n’a été exécuté pour cette phase.

**Contrôles de code effectués :** tests isolés sur le résolveur de rôle/sélection (10 assertions passées); `npx tsc --noEmit` passe après raccordement. Exports Expo Android/iOS et `git diff --check` en cours de validation. Pas de changement backend, d’API, de rôles métier ni de données.

## Phase 05 — Navigation globale (10 décembre 2026)

- [x] NAV-05-01 — Définir les routes typées, métadonnées de page et destinations Menu/BottomNavigation dans src/navigation/routes.ts.
- [x] NAV-05-02 — Remplacer les états séparés tab, schoolPage et studentPage par une route canonique et une pile Retour (useAppNavigation).
- [x] NAV-05-03 — Synchroniser l’onglet actif depuis la destination réelle; finance n’active aucun onglet; sous-pages scolaires activent Vie scolaire.
- [x] NAV-05-04 — Partager le PageHeader pour les pages concernées; conserver les en-têtes internes Home et Vie scolaire.
- [x] NAV-05-05 — Retirer l’état actif visuel du Menu et conserver ses destinations, contrôles et badge messages.
- [x] NAV-05-06 — Appliquer les gardes parent/élève, permission Transport et flag Notes; couvrir Menu, accès rapides, notifications et Retour matériel.
- [x] NAV-05-07 — Restaurer le scroll au retour et démarrer les nouvelles destinations en haut.
- [🧪] NAV-05-08 — TypeScript, Expo install check, diff check, assertions et exports Metro Android/iOS passés; revue visuelle appareil en attente. Expo Doctor : 15/18, dont deux alertes de configuration déjà documentées et un échec réseau React Native Directory.

Fichiers Phase 05 : src/navigation/routes.ts, src/navigation/useAppNavigation.ts, src/components/BottomNavigation.tsx, src/components/PageHeader.tsx, src/features/menu/screens/MenuScreen.tsx, src/app/MobileApp.tsx.
Dernière action Phase 05 : assertions et exports Android/iOS. L’utilisateur a validé l’implémentation Phase 05; la revue appareil reste suivie comme une vérification terrain ouverte.

## Phase 06 — Authentification et session (10 décembre 2026)

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Tests | Restant |
|---|---|---:|---|---|---|---|---|
| AUTH-06-01 | Login sur primitives partagées, champs obligatoires et erreurs proches du champ; conserver identifiant libre, mot de passe exact, autofill, clavier | P1 | ✅ Code/test ciblé | Login | `src/features/auth/screens/AuthenticationScreen.tsx`, `src/shared/components/AppPrimitives.tsx`, `src/features/auth/authenticationRules.ts` | TypeScript; auth tests | Vérification clavier/autofill sur iOS/Android |
| AUTH-06-02 | Empêcher les doubles soumissions; messages non techniques et traduits pour identifiants, réseau, timeout, 403 et serveur | P0 | ✅ Code/test ciblé | Login | `src/app/MobileApp.tsx`, `src/features/auth/authenticationRules.ts`, `src/features/auth/verify-auth.cjs`, `src/i18n/translations/en.ts`, `package.json` | 14 assertions auth | Parcours backend avec erreurs réelles |
| AUTH-06-03 | Restaurer préférences avant l’écran, vérifier session, conserver une session en cas réseau/403 | P1 | ✅ Vérification statique | Démarrage | `src/app/MobileApp.tsx`, `src/features/auth/authenticationRules.ts` | TypeScript/tests | Cas offline et SecureStore sur appareil |
| AUTH-06-04 | Déconnexion locale immédiate, purge des données et fermeture des routes; dédupliquer 401 et ignorer les réponses tardives | P0 | ✅ Vérification statique | Profil et écrans authentifiés | `src/app/MobileApp.tsx` | TypeScript; navigation 25 | Test tactile/retour Android et réponses tardives intégré |
| AUTH-06-05 | Préserver AppFooter et source HTTPS de confidentialité; copyright année dynamique et version profil dynamique | P1 | ✅ Réutilisation vérifiée | Login, Profil | Composants existants `src/components/AppFooter.tsx`, `src/config/legalLinks.ts` | TypeScript | Test d’ouverture du lien sur appareil |
| AUTH-06-06 | Scénarios AUTH-01..27 Light/Dark FR/EN, profils, accessibilité et appareils | P1 | 🧪 En attente | Login/session/Profil | Aucun natif | Exports JS des deux plateformes | Compte/API de test et appareil disponibles requis |
| AUTH-06-07 | Non-régression et documentation | P1 | 🧪 Contrôles statiques passés | Projet | `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/UX_AUDIT.md`, `docs/AUDIT_REPORT.md`, `docs/PLAN-ACTION.md`, `docs/TASKS.md`, `TASKS.md` | TypeScript, 14 auth, 25 navigation, Expo install check, Expo Doctor 15/18, exports Android/iOS, diff check | Anomalies Doctor et revue terrain ouvertes |

Créés : `src/features/auth/authenticationRules.ts`, `src/features/auth/verify-auth.cjs`. Aucun package ajouté, aucun endpoint, payload, rôle, permission, configuration native ou signature modifié. Aucun fichier supprimé. Les changements Git staged/unstaged présents avant cette phase ont été conservés; aucun commit/push.

Phase 06 : implémentation technique validée; tests Login/session sur appareils/backend restent ouverts en parallèle, sans bloquer la Phase 07.

## Phase 07 — HomeScreen

- [x] Tableau de bord parent/élève avec carte scolaire partagée, accès conditionnels et permissions conservées.
- [x] Aperçu d’emploi du temps récurrent, sans date de cours inventée; masqué sans profil sélectionné.
- [x] Assiduité ventilant les absences justifiées et non justifiées.
- [x] Situation financière basée sur le résumé API et échéances avec solde restant positif.
- [x] Messages récents, compteur non lus partagé et format 99+.
- [x] Chargement progressif, erreurs indépendantes, conservation des données déjà chargées.
- [x] Réessais ciblés pour chaque bloc et profils scolaires.
- [x] Tests ciblés, TypeScript et exports JavaScript Android/iOS.
- [ ] Validation visuelle sur appareil, API authentifiée de démonstration, Light/Dark et FR/EN.


### Phase 07 — contrôles

- `npm run typecheck` : réussi.
- `npm run test:home` : 22 assertions; `npm run test:auth` : 14; `npm run test:navigation` : 25 — réussis.
- `npx expo install --check` : dépendances à jour.
- Exports Expo Android et iOS : réussis (bundles JavaScript, pas builds natifs).
- `npx expo-doctor` : 16/18; alertes de configuration natives hors périmètre conservées.
- `git diff --check` : réussi; seuls avertissements LF/CRLF existants.
- Appareil/API : non vérifiés; `adb devices` ne retourne aucun appareil.


Phase 07 : les erreurs affichent une action de relance propre à chaque bloc (emploi du temps, assiduité, finances, messages). Cela remplace la limitation de rafraîchissement global mentionnée dans la première note UX.

## Correctif Phase 06 — synchronisation globale Light/Dark (2026-12-10)

- [x] Cause identifiée : `MobileApp` détenait déjà le thème restauré, mais omettait `darkMode` sur `LoginScreen`; son défaut local `false` imposait Light. `OnboardingScreen` avait le même défaut de repli et ne recevait pas la préférence globale.
- [x] Le Login et l’onboarding reçoivent désormais le booléen du thème racine obligatoire, sans valeur par défaut locale. Le StatusBar pendant la restauration suit ce thème.
- [x] La préférence explicite reste en AsyncStorage, indépendante de la session; sans préférence, Appearance suit le système jusqu’au premier choix explicite.
- [x] `npm run typecheck`, `npm run test:auth` (14), `npm run test:navigation` (25), `node src/app/verify-theme.cjs` (11), `git diff --check` réussis.
- [ ] Vérification visuelle sur appareil/émulateur : ADB n’est pas disponible dans l’environnement (`adb` non reconnu).
- Fichiers code : `src/app/MobileApp.tsx`, `src/features/auth/screens/AuthenticationScreen.tsx`, `src/features/onboarding/screens/OnboardingScreen.tsx`, `src/app/verify-theme.cjs`; documentation Phase 06.
- Aucun changement de design, API, configuration native, permission, règle métier, commit ou push.

## Reprise actualisée — Phase 08 (11 décembre 2026)

- État précédent : Phase 07 implémentée et validée techniquement par l’utilisateur; ses contrôles terrain restent ouverts.
- 🔄 Phase 08 : code et tests ciblés réalisés; exports/Expo Doctor et validation visuelle/appareil en attente.
- Progression des phases : Phases 01–03 clôturées; Phases 04–08 implémentées avec validation terrain restante; Phases 09–15 non commencées. Les anomalies P0 de signature Android et permissions backend restent ouvertes.
- Dernier travail terminé : `test:school` (24 assertions) et non-régressions TypeScript/Auth/Navigation/Home/Expo install/diff check.
- Prochaine action : terminer Expo Doctor et exports JavaScript Android/iOS, documenter les résultats et attendre validation Phase 08 avant Phase 09.
- Aucun test appareil/API ou rendu visuel n’est revendiqué. Aucun commit, push ou publication.

## Mise à jour de reprise — 11 décembre 2026

Cette entrée complète et remplace le statut des phases indiqué plus haut : la Phase 07 est implémentée et validée techniquement; ses vérifications terrain restent ouvertes. La Phase 08 est maintenant implémentée, avec 24 assertions scolaires, TypeScript, Auth (14), Navigation (25), Home (22), Expo install check, diff check et exports JavaScript Android/iOS réussis. Expo Doctor indique 16/18, deux problèmes préexistants de configuration native hors périmètre. La revue visuelle/API/appareil reste à faire; la Phase 09 attend votre validation explicite. Aucun commit, push, build natif ni publication.

## Reprise — Phase 08.1 (11 décembre 2026)

- 🔄 Phase 08.1 : corrections de périmètres, conservation des données en rafraîchissement, dates/heures et détails de présence.
- ✅ TypeScript et les 12 nouveaux scénarios scolaires sont passés après correction de deux erreurs révélées pendant la vérification.
- ⏳ Suites Auth/Home/Navigation, Expo install check et diff check : relancées; exports et Expo Doctor à consigner avant clôture technique.
- 🧪 Validation visuelle Android/iOS et appels API réels restent ouverts; aucun résultat de terrain ne sera déclaré sans exécution.
- Dernière correction : aligner la portée d’assiduité sur utilisateur/établissement/année/inscription/mois; chevauchement imbriqué détecté et couvert.
- Prochaine action : terminer tous les contrôles techniques et actualiser ce suivi avec les résultats réels. Phase 09 reste en attente d’approbation de la Phase 08.1.
- Aucun commit, push, publication ou accès aux données de production.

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
## Phase 10 — Messages et notifications (2026-12-11)

| ID | Tâche | Priorité | Statut | Écrans | Fichiers | Tests / blocages |
|---|---|---|---|---|---|---|
| MSG-10-01 | Recherche locale accent-insensible, dates fiables, état vide sans résultat et pagination Messages | P1 | ✅ Implémenté et testé techniquement | Messages, tableau de bord | `src/features/school/screens/MessagesScreen.tsx`, `src/features/school/components/messages/messages.utils.ts`, `MessageListItem.tsx`, `MessageEmptyState.tsx`, `messages.styles.ts`, `src/features/home/components/HomeDashboardSections.tsx`, `src/i18n/translations/en.ts` | `test:messages` (33 assertions), TypeScript, exports Android/iOS; recherche limitée aux pages déjà chargées |
| MSG-10-02 | Source unique du compteur non lu et affichage uniforme du badge (0 caché, 1–99 exact, >99 en 99+) | P1 | ✅ Implémenté et testé techniquement | Header, BottomNavigation, Menu, Inbox | `src/shared/utils/formatBadgeCount.ts`, `src/components/AppHeader.tsx`, `BottomNavigation.tsx`, `src/features/menu/screens/MenuScreen.tsx`, `MessageSummaryCard.tsx`, `src/app/MobileApp.tsx` | Le total affiché vient de `unread_count` serveur; tests des bornes du badge |
| MSG-10-03 | Sécuriser les notifications locales et les destinations ouvertes | P1 | ✅ Implémenté et testé statiquement | Session, Messages | `src/app/MobileApp.tsx` | Permission conditionnelle et mémorisée; refus sans blocage des messages; destination et établissement vérifiés; notifications seulement à partir des messages serveur non lus |
| MSG-10-04 | Contrôle qualité et suivi de phase | P1 | 🧪 Vérification technique faite, validation sur appareil ouverte | Messages, navigation globale | `src/features/school/verify-messages.cjs`, `package.json`, `TASKS.md`, `docs/TASKS.md`, `docs/PLAN-ACTION.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/UX_AUDIT.md`, `docs/AUDIT_REPORT.md` | TypeScript, tests Auth 14, Navigation 25, Home 22, School (dont 12 régressions), Finance 16, Messages 32; Expo install check et exports réussis. Light/Dark, FR/EN, données API réelles, iOS/Android appareil restent à parcourir |

- **Contrats réellement disponibles :** `GET /schools/{schoolId}/messages?page=N`, `GET /schools/{schoolId}/messages?unread=1&page=N`, réponse paginée incluant `unread_count`. Il n’existe dans le client/API inspecté ni route de marquage comme lu, ni boîte d’alertes persistante, ni champ expéditeur individuel, ni pièces jointes/réponse; aucun n’a été simulé.
- **Notifications appareil :** seules les notifications locales déclenchées depuis les données de messages non lus sont disponibles dans le code actuel. Aucun token n’est inscrit côté serveur et aucune notification distante/arrière-plan n’est revendiquée. Refuser la permission laisse l’inbox utilisable.
- **Limites d’affichage :** le nom de l’établissement est le contexte expéditeur disponible; la recherche couvre seulement les pages déjà chargées et le screen l’indique. Les dates invalides restent signalées comme indisponibles; une date sans heure ne reçoit pas d’heure inventée.
- **Expo Doctor :** 15/18; deux problèmes de configuration connus (`android.usesCleartextTraffic` non admis par le schéma et projets natifs non synchronisés avec les propriétés Prebuild), plus une réponse inattendue du catalogue React Native. Aucun changement natif appliqué.
- **Git :** aucun commit, push, build natif ni publication; changements staged/unstaged préexistants préservés.
- **État final de la phase :** implémentation et contrôles techniques réussis; la revue sur appareil/API réelle reste ouverte. Aucune Phase 11 commencée.

## Phase 11 — Profil et Account (2026-12-11)

| ID | Tâche | Priorité | Statut | Écran | Fichiers concernés | Résultat / points ouverts |
|---|---|---|---|---|---|---|
| PROFILE-11-01 | Harmoniser les informations Profil avec la carte partagée et le Design System | P1 | ✅ Implémenté, tests techniques réussis | Mon profil | `src/features/profile/screens/ProfileScreen.tsx`, `src/components/UserProfileCard.tsx`, primitives partagées | Carte exacte réutilisée; rôle résolu depuis les rôles autorisés; e-mail seulement s’il est fourni; identifiant et établissement non répétés dans les informations personnelles |
| PROFILE-11-02 | Limiter Account à Privacy Policy et Log out | P1 | ✅ Implémenté, tests techniques réussis | Mon profil | `ProfileScreen.tsx`, `src/config/legalLinks.ts`, `src/components/AppFooter.tsx` | URL HTTPS centralisée issue de `app.json`; absence de lien invalide => pas d’interaction/chevron; footer dynamique natif puis Expo |
| PROFILE-11-03 | Confirmation, session sécurisée et conservation des préférences | P1 | ✅ Comportement existant vérifié et conservé | Profil, Login, navigation | `src/app/MobileApp.tsx`, `src/i18n/LanguageProvider.tsx`, `src/config/storageKeys.ts` | Session invalidée localement, SecureStore effacé, données/route réinitialisées, révocation serveur non bloquante; thème et langue non supprimés |
| PROFILE-11-04 | Tests et documentation | P1 | 🧪 Contrôles techniques passés; validation appareil ouverte | Profil | `src/features/profile/verify-profile.cjs`, `package.json`, `TASKS.md`, documents `docs/` | `test:profile` 27 assertions; typecheck, tests de non-régression et exports Expo Android/iOS passés; vérifier visuellement sur appareil reste à faire |

- **Structure obtenue :** Header global et titre Mon profil; carte utilisateur partagée; Informations personnelles (type de compte et e-mail s’il existe); sécurité/changement de mot de passe existant; Account (deux actions seulement); footer CampusFlow + version dynamique.
- **Profils :** parent et élève viennent de `resolveMobileAccountProfile`; compte non pris en charge reste identifié comme tel, sans déduire de rôle depuis le nom/e-mail et sans ajout de droits.
- **Champs absents :** le modèle mobile ne fournit pas de téléphone. Le nom et l’établissement sont déjà dans la carte; l’identifiant, les permissions et les IDs techniques ne sont pas ajoutés au panneau personnel.
- **Politique :** `config/legalLinks.ts` valide l’URL HTTPS unique `https://campusflow.ma/privacy-policy` déclarée dans `app.json`. Si absente/invalide, Privacy Policy reste non interactive; ouverture échouée => message localisé.
- **Footer :** `AppFooter` prend `Application.nativeApplicationVersion`, puis `Constants.expoConfig?.version`, sinon montre uniquement CampusFlow; aucune version codée dans ProfileScreen.
- **Déconnexion :** confirmation native localisée Annuler/Se déconnecter; l’état local, le token sécurisé, données scolaires/financières/messages et navigation sont effacés immédiatement; la révocation `/auth/logout` est tentée sans empêcher le logout hors ligne. Thème et langue sont stockés à part et restent en place.
- **Vérifications :** `typecheck`; `test:profile` 27; `test:messages` 33; `test:finance` 16; `test:school` (12 scénarios Phase 08.1); `test:home` 22; `test:auth` 14; `test:navigation` 25; `verify-theme.cjs` 11; Expo install-check; exports JS Android/iOS (1 017 modules chacun); diff check à exécuter après documentation.
- **Diff Git :** `git diff --check` exécuté après documentation sans erreur de whitespace; avertissements de conversion LF/CRLF uniquement.
- **Expo Doctor :** 16/18. Alertes conservées : `android.usesCleartextTraffic` hors schéma Expo et configuration `app.json` non synchronisée avec les dossiers natifs. Aucune config native modifiée.
- **Validations ouvertes :** compte réel/API authentifiée; affichage Light/Dark et FR/EN sur appareil, noms/e-mails longs, lecteur d’écran et réduction du mouvement. `adb` est absent de cet environnement et aucun simulateur iOS n’est disponible; aucun contrôle visuel ne doit être revendiqué.
- **Git :** changements staged/unstaged antérieurs conservés; aucun commit, push, build natif ou publication. Phase 12 non commencée.
## Phase 12 — États d’interface, Skeletons et animations (2026-12-11)

| ID | Tâche | Priorité | Statut | Écrans | Fichiers | Tests / limites |
|---|---|---|---|---|---|---|
| UI-12-01 | Centraliser le cycle Shimmer et respecter Reduce Motion / AppState | P1 | ✅ Implémenté, vérifié | Tous les états de chargement | Shared.tsx, useMotionPreferences.tsx, theme/tokens.ts | Shimmer 1 600 ms synchronisé; arrêt sans Skeleton, en arrière-plan et sous Reduce Motion |
| UI-12-02 | Réutiliser les Skeletons spécifiques et annonces accessibles | P1 | ✅ Vérifié | Accueil, élèves, planning, finance, messages, démarrage | Shared.tsx, écrans concernés, FeedbackStates.tsx | Skeletons existants gardés; lignes décoratives masquées aux lecteurs |
| UI-12-03 | Distinguer chargement initial, actualisation, vide, erreur et pagination | P1 | ✅ Vérifié techniquement | Home, Students, Timetable, Finance, Messages | Screens et MobileApp.tsx | Tests métier existants; données conservées lors d’un refresh en erreur |
| UI-12-04 | Normaliser états vides et erreurs, variantes thème et actions | P1 | ✅ Implémenté, vérifié | Écrans distants et états vides | FeedbackStates.tsx, EmptyState.tsx, feedback.ts | 33 assertions; 403 séparé; hors-ligne uniquement sur confirmation; retry avec callback |
| UI-12-05 | Réduire abonnements et animations redondants | P1 | ✅ Contrôlé statiquement et TypeScript | Header, navigation, Login, onboarding, école, messages, cartes | useMotionPreferences.tsx, primitives et composants animés | Listener Reduce Motion central; mouvements non essentiels supprimés |
| UI-12-06 | Maintenir confirmations et retours existants sans feedback fictif | P2 | ✅ Comportement préservé | Profil, Menu, BottomSheets | Fichiers existants | Confirmation native et métier inchangés; aucun Toast artificiel |
| UI-12-07 | Non-régression et contrôles techniques | P1 | 🧪 Tests automatisés réussis; appareil ouvert | Application | verify-feedback.cjs, verify-messages.cjs, package.json | TypeScript; feedback 33, messages 33, profile 27, finance 16, school, home 22, auth 14, navigation 25, thème 11; Expo install-check; Doctor 16/18 |
| UI-12-08 | Revue visuelle Light/Dark, FR/EN, grands textes et lecteurs d’écran | P1 | 🧪 Ouvert | Application mobile | Aucun appareil disponible | adb et simulateur iOS absents; aucune validation visuelle revendiquée |

- **État :** code et tests techniques effectués; revue terrain ouverte.
- **Audit initial :** Shimmer 1 600 ms, palettes, Skeletons spécifiques et conservation des données étaient déjà en partie présents. Erreurs hétérogènes et plusieurs listeners Reduce Motion. Pas de détection réseau fiable.
- **Décisions :** aucune dépendance, API, donnée persistante, config native ou délai artificiel ajoutés. Le 403 ne déconnecte pas et ne propose pas de retry inutile; le handler 401 est conservé.
- **Anomalies ouvertes :** autorisations serveur P0 hors périmètre mobile; deux alertes Expo Doctor sur configuration existante; validation appareil/accessibilité nécessaire.
- Aucun commit, push, build natif ou publication. La Phase 13 a ensuite été ouverte après validation utilisateur; état détaillé ci-dessous.
### Clôture des contrôles techniques Phase 12 — 11 décembre 2026

- Exports JS Expo : Android et iOS réussis, 1 020 modules chacun. Il ne s’agit pas de builds natifs.
- Tests : typecheck; feedback 33 assertions; navigation 25; auth 14; home 22; school (12 scénarios de régression Phase 08.1); finance 16; messages 33; profile 27; thème 11 — tous réussis.
- Expo install-check : dépendances à jour. Expo Doctor : 16/18, deux anomalies de configuration préexistantes (schéma usesCleartextTraffic et dossiers natifs non synchronisés). Diff check propre; avertissements CRLF uniquement.
- Toujours ouverts : validation visuelle/device, animations réelles, API authentifiée, FR/EN en situation, agrandissement texte, TalkBack/VoiceOver. La phase attend la validation terrain; aucune Phase 13 démarrée.
- **Fichiers code concernés par la Phase 12 :** package.json; src/app/MobileApp.tsx; src/components/AnimatedBrandBackground.tsx, AnimatedHeaderBackground.tsx, AnimatedLoginWaveBackground.tsx, AppHeader.tsx, BottomNavigation.tsx, CampusIcon.tsx, EmptyState.tsx, FeedbackStates.tsx (créé), SchoolProfileCard.tsx, SchoolProfileState.tsx, Shared.tsx, UserProfileCard.tsx; src/features/auth/screens/AuthenticationScreen.tsx; src/features/finance/screens/StudentFinanceScreen.tsx; src/features/home/components/HomeDashboardSections.tsx et screens/HomeScreen.tsx; src/features/onboarding/screens/OnboardingScreen.tsx; src/features/school/components/TimetableScreen.tsx et messages/MessageEmptyState.tsx, MessageSummaryCard.tsx; src/features/school/screens/MessagesScreen.tsx et SchoolScreen.tsx; src/features/school/verify-messages.cjs; src/features/students/components/StudentCard.tsx, StudentsSummaryCard.tsx et screens/StudentsScreen.tsx; src/i18n/translations/en.ts; src/shared/components/AppPrimitives.tsx et index.ts; src/shared/hooks/useMotionPreferences.tsx (créé); src/shared/utils/errors.ts, feedback.ts (créé), verify-feedback.cjs (créé).
- **Précaution Git :** plusieurs fichiers étaient déjà staged ou contenaient des changements des Phases antérieures; aucun n’a été désindexé ou écrasé, et aucun commit n’a été créé.
- **Correction feedback :** une réponse de transport sans statut HTTP ne se présente plus comme un appareil hors-ligne; une détection explicite de connectivité reste requise pour l’état Offline.

## Phase 13 — Performance, API et sécurité (11 décembre 2026)

| ID | Tâche | Priorité | Statut | Écrans / périmètre | Fichiers concernés | Tests / points ouverts |
|---|---|---:|---|---|---|---|
| API-13-01 | Ajouter l’annulation XHR des lectures obsolètes et préserver les gardes de scope | P1 | ✅ Vérifié techniquement | Accueil, élèves, finance, présence, planning, messages, transport | `src/services/http/apiClient.ts`, `src/features/school/services/schoolApi.ts`, `src/app/MobileApp.tsx` | Test API 11 assertions, typecheck, exports Android/iOS réussis |
| API-13-02 | Centraliser timeout, erreurs réseau/annulation et messages UI localisés | P1 | ✅ Vérifié techniquement | Toutes les requêtes et états erreur | `src/services/http/apiClient.ts`, `src/shared/utils/errors.ts`, `src/i18n/translations/en.ts` | Timeout conservé à 25 s; tests auth/API; aucun retry automatique |
| API-13-03 | Cache/déduplication/retry automatiques | P1 | ✅ Décision documentée | API complète | `docs/PERFORMANCE_REPORT.md` | Aucun mécanisme ajouté : pas de bénéfice mesuré et risques de mélange de contextes/données sensibles |
| PERF-13-01 | Mesurer les exports et ressources disponibles | P1 | ✅ Mesures collectées | Bundle Android/iOS, assets | `docs/PERFORMANCE_REPORT.md` | Bundles et assets mesurés; démarrage/mémoire réseau non mesurés, appareil absent |
| PERF-13-02 | Profilage rendu, listes, animations et extraction MobileApp | P2 | 🧪 Partiellement audité | App entière | `docs/PERFORMANCE_REPORT.md` | Aucun goulot démontré; aucune extraction spéculative ni migration FlatList |
| SEC-13-01 | Valider l’isolation tenant/élève côté backend avec comptes de test | P0 | ❌ Bloqué hors dépôt mobile | Endpoints backend | `docs/SECURITY_AUDIT.md` | Nécessite environnement backend de test et comptes contrôlés; aucun test production |
| SEC-13-02 | Vérifier signature réellement utilisée par EAS/AAB | P0 | 🧪 Vérification console restante | Android release | `android/app/build.gradle`, `eas.json`, `docs/SECURITY_AUDIT.md` | Release local configuré avec debug signing; vérifier Play App Signing/EAS avant autre distribution; configuration native non modifiée |
| SEC-13-03 | Auditer stockage, logs, URL et dépendances | P0/P1 | ✅ Audit consigné | Application | `docs/SECURITY_AUDIT.md`, `src/app/MobileApp.tsx`, `src/features/auth/serverUrlRules.ts` | Stockage inventorié; garde HTTPS restauré et testé (8); npm audit 1 critique/3 élevés/22 modérés à traiter dans une phase compatible |
| DOC-13-01 | Mettre à jour rapports et plan | P1 | ✅ Vérifié | Projet | `docs/PERFORMANCE_REPORT.md`, `docs/SECURITY_AUDIT.md`, docs de suivi | Synthèses mises à jour; non-régressions, exports et diff checks réussis |

- **Mesures avant/après :** export Android 3 133 541 → 3 137 636 octets; iOS 3 121 028 → 3 125 132 octets. La différence correspond au code annulation/tests; aucune baisse de bundle n’est revendiquée. 1 021 modules par export final.
- **P0 ouverts :** isolation et autorisations Laravel non prouvées; signature de l’AAB réellement publié à vérifier. Le build local `release` utilise `signingConfigs.debug` et ne doit pas servir à une distribution hors du pipeline Play App Signing vérifié.
- **Non mesuré :** démarrage à froid, FPS, mémoire, payloads API, taille APK/AAB et comportement réel appareil. `adb` non disponible.
- **État Git :** changements staged et unstaged antérieurs conservés; aucun commit, push, build natif ou publication.
- **Dernière action :** rapports synchronisés; toutes les suites automatisées et exports finaux passent. Phase 13 prête pour revue utilisateur; ne pas commencer Phase 14 avant validation explicite.


### Phase 16.3 — Exercices et devoirs (13 décembre 2026)

- ✅ MOB-HW-01 — Écrans liste/détail, service API et intégration Vie scolaire créés; typecheck validé.
- ✅ MOB-HW-02 — 59 assertions homework, toutes les suites existantes, typecheck, expo install check, exports JS Android/iOS et git diff checks exécutés avec succès. Expo Doctor 16/18; deux alertes de configuration non modifiées sont documentées.
- ✅ MOB-HW-03 — Feature flag séparé; production et écritures désactivées. MOBILE_FEATURES.grades inchangé.
- ⏳ MOB-HW-04 — Recette authentifiée et contrôle appareil : non exécutés; aucun résultat terrain revendiqué.
- 🧪 MOB-HW-05 — Accueil et synchronisation réalisés et vérifiés par tests locaux; aucun appareil/API recette. Production demeure désactivée.

Point de reprise : code Phase 16.3, tests automatiques et exports terminés; validations terrain/API de recette restent ouvertes. Attendre la validation finale avant toute phase suivante. Le fichier préexistant docs/EXERCISES_HOMEWORK_AUDIT.md est préservé.


### Phase 16.4 — Intégration et validation Homework (13 décembre 2026)

- ✅ MOB-HW-05A — Section Home après Emploi du temps et avant Présences; compteurs serveur, deux échéances maximum, navigation détail/Voir tout.
- ✅ MOB-HW-05B — HomeworkSummaryCard partagé Home/liste; un seul propriétaire de synthèse, scopes/session protégés, erreurs/réessais indépendants et données valides du même scope conservées.
- ✅ MOB-HW-05C — Origine détail conservée; retours Home/liste, filtres/scroll préservés; pas de chargement de liste paginée derrière le détail ouvert depuis Home.
- ✅ MOB-HW-05D — Typecheck, 13 suites automatisées, Expo install check, exports JS Android/iOS et checks Git validés. Expo Doctor 16/18 pour alertes antérieures.
- ⏳ MOB-HW-05E — Recette API authentifiée, profils Parent/Élève et validation Android/iOS sur appareil non exécutés.
- ⏳ MOB-HW-05F — Activation production interdite en attente des critères de recette, risques P0 et Phase 15.

Point de reprise : implémentation Phase 16.4 et vérifications locales terminées; attendre la validation finale utilisateur. NO GO recette complète sans API/appareil; NO GO production.

## Consolidation globale — 14 décembre 2026

- ✅ TypeScript et 13 suites automatisées passés avant mise à jour npm; post-mise-à-jour à confirmer.
- ✅ Nettoyage : retrait de expo-print / expo-sharing non référencés; suppression du champ Expo android.usesCleartextTraffic invalide, manifeste Android principal conservant `false`.
- ⚠️ npm audit compatible non-force : 25 vulnérabilités (0 critique, 3 élevées, 22 modérées); migration majeure écartée.
- ⚠️ Expo Doctor 17/18; propriétés natives encore non synchronisées avec les dossiers Android/iOS existants. Aucun prebuild lancé.
- ❌ P0 recette backend d’isolation école/élève et certificat AAB de production non prouvés.
- ⏳ Phase 15 non clôturée; validations appareil/API authentifiée, confidentialité/store et signature restent à faire.
- ✅ Rapports ajoutés : `docs/FINAL_PROJECT_STATUS.md`, `docs/PRODUCTION_READINESS_REPORT.md`, `docs/RECETTE_FONCTIONNELLE.md`, `docs/ACCESSIBILITY_REPORT.md`, `docs/RESPONSIVE_TEST_MATRIX.md`.
- ⏳ Phases 17–21 non commencées. Aucun commit/push/build cloud/publication.

## Phase 15.1 — Configuration native et signature Android (14 décembre 2026)

- ✅ NATIVE-15.1-01 — Source de vérité Android natif / iOS CNG, IDs, version et alert Expo audités (`docs/NATIVE_CONFIGURATION_REPORT.md`).
- ✅ NATIVE-15.1-02 — Profil EAS dev/preview/prod résolu sans commande credential ni build; production store et secrets remote.
- ✅ SEC-15.1-01 — Release Gradle séparé de debug; code debug inchangé; credentials.json ignoré.
- ✅ NET-15.1-01 — Manifeste source main interdit HTTP; overlays HTTP confinés aux variantes debug.
- 🧪 AND-15.1-02 — Build natif/merge manifest impossible : SDK Android manquant. Aucun artefact AAB trouvé.
- ❌ SIG-15.1-01 P0 — Certificate AAB de distribution non vérifié; credentials EAS non consultés/modifiés.
- ✅ Tests code/Expo : typecheck, 13 suites, expo install-check et exports JS Android/iOS passés; Expo Doctor 17/18 sur l’alerte mixte natif/CNG; diff-checks après corrections à finaliser.
- ⏳ Étape manuelle : installer SDK Android valide, inspecter les credentials EAS en lecture seule, puis vérifier l’AAB signé selon `docs/ANDROID_SIGNING_VALIDATION.md`.
- ⏳ Phases 15.2–15.6 non commencées. Aucun build EAS, commit, push ou publication.

## Phase 15.2 — sécurité backend et isolation (14 décembre 2026)

- ✅ SEC-15.2-01 — Matrice exhaustive des 18 routes v1 et contrôles d’accès documentée.
- ✅ SEC-15.2-02 — 16 tests API backend ciblés passent (314 assertions) sur SQLite mémoire; couvre auth, rate limit, compte inactif, parent/enfant et plusieurs domaines.
- ✅ SEC-15.2-03 — `npm run typecheck` et 13 suites mobiles réussis.
- 🧪 SEC-15.2-04 — Suite Laravel complète : 162 réussites, 29 échecs préexistants identiques à la baseline Phase 16.2.
- ❌ SEC-15.2-P0 — Recette authentifiée API de préproduction indisponible; aucun trafic vers production.
- ⚠️ SEC-15.2-P1 — Permissions serveur de certains endpoints couvrent staff; portée d’accès mobile à confirmer sans assimiler UI à sécurité.
- ❌ SEC-15.2-P0 — Test de concurrence MySQL absent; environnement isolé non fourni.
- ⏳ SIG-15.1-P0 — Certificat véritable AAB et manifeste fusionné restent à vérifier.

Dernière tâche terminée : vérifications automatisées locales et rapports Phase 15.2. Prochaine action : exécuter la recette avec API/DB de préproduction isolée puis contrôler l’AAB; ne pas commencer Phase 15.3 avant validation de clôture.

## Phase 15.3 — Dépendances et vulnérabilités (14 décembre 2026)
- ✅ DEP-15.3-01 — Audit baseline 25 nœuds : 0 critiques, 3 hautes, 22 modérées.
- ✅ DEP-15.3-02 — PostCSS corrigé 8.4.49 → 8.5.23 via override 8.x; audit après : 23 nœuds, 0 critiques, 2 hautes, 21 modérées.
- ✅ DEP-15.3-03 — Typecheck, 13 suites, Expo install check, exports Android/iOS et git diff check passés.
- ⚠️ DEP-15.3-04 — Expo Doctor 17/18; seule alerte : configuration mixte dossiers natifs/app.json. git diff --cached --check reprend 5 whitespace préexistants.
- ⏳ DEP-15.3-05 — `image-size` et `tar` haut restent bloqués par les plages upstream; modérés Expo/RN/SVG documentés. NO GO publication.
- Rapports : `docs/DEPENDENCY_SECURITY_REPORT.md`, `docs/DEPENDENCY_UPGRADE_PLAN.md`. Aucun changement backend, métier ou feature flag; aucun build natif, commit, push ou déploiement.

## Phase 15.4 — recette fonctionnelle Android/iOS (14 décembre 2026)
- ✅ ACC-15.4-01 — Inventaire réel : Android Studio/SDK installés (36/36.1), ADB disponible par chemin; iOS non disponible sur Windows.
- ✅ ACC-15.4-02 — Typecheck, 13 suites mobiles, PHPUnit MobileApi (16/314, SQLite :memory:), Expo install check et exports Android/iOS réussis.
- 🧪 ACC-15.4-03 — Matrice de 137 scénarios uniques / 274 exécutions Android+iOS : tous BLOCKED faute device/AVD et API recette authentifiée.
- ⚠️ ACC-15.4-04 — APK local « release » (7 déc., code1/v0.1.0) signé Android Debug; aucun AAB distribution trouvé.
- ⚠️ ACC-15.4-05 — Doctor 17/18; diff cached check conserve 5 whitespace préexistants; `npm audit` 23 (2 hauts, 21 modérés).
- ⏳ ACC-15.4-06 — Reprendre uniquement quand device(s), API préproduction isolée et comptes fictifs sont fournis. Aucun test prod/EAS build/commit/push.
- Rapports : `docs/MOBILE_FUNCTIONAL_ACCEPTANCE_REPORT.md`, `docs/MOBILE_ACCEPTANCE_TEST_MATRIX.md`, `docs/MOBILE_DEFECT_REGISTER.md`. Production NO GO; Phase 15.5 non commencée.

## Phase 15.4.0 — harmonisation de marque verte (14 décembre 2026)

- Tokens, composants partagés, surfaces Light/Dark, gradients d’action, Header, Login, onboarding, navigation et couleurs natives harmonisés sur le favicon local vert. Bleu conservé pour les fonctions informatives et certains modules métier; rouge/orange restent sémantiques.
- Icônes Expo/Android, splash Dark/Light, wordmark et illustrations onboarding mis à jour. `expo-splash-screen` ajouté selon la compatibilité SDK 54.
- Contraste calculé depuis les tokens et asserté avec `test:contrast`; détail dans `docs/BRAND_HARMONIZATION_REPORT.md`. Inventaire et références dans `docs/BRAND_ASSETS_INVENTORY.md`.
- Aucune logique métier/API/permission/feature flag, aucun ID/version natif, aucun backend touché. Pas de prebuild, build cloud, commit, push ou déploiement.
- État terrain : aucun ADB/device connecté; captures Light/Dark et rendu natif restent à exécuter. Phase 15.4 mise en pause jusqu’à validation utilisateur de cette identité.
## Phase 15.4 — progression au 14 décembre 2026

- ✅ Environnement inventorié : SDK/Studio/ADB, AVD `campusflow`, Expo Go; hôte iOS absent.
- ✅ TypeScript, 13 suites automatisées, Expo install-check (mode hors ligne) et exports JS Android/iOS vérifiés.
- ✅ APK debug compilé et installé; capture Expo Go Android onboarding + Login Light/Dark.
- 🧪 Splash Expo SDK54 : `expo-system-ui ~6.0.9` ajouté et `userInterfaceStyle` réglé sur `automatic`; config introspectée sans les avertissements précédents. Rendu du vrai splash release reste à vérifier.
- ⚠️ Expo Doctor 17/18 : dossiers natifs et config Expo non synchronisés sans CNG/prebuild.
- ❌ Recette native APK, iOS, API, profils Parent/Élève, autres modules et accessibilité appareil bloqués (Metro/AVD, absence Xcode/API recette/comptes fictifs).
- ❌ Phase 15.5 non autorisée à commencer : statut NO GO.

Dernière tâche réalisée : recette réelle onboarding et Login Android Expo Go en Light/Dark; prochaine action : relancer Android avec bundler/dev-client accessible et obtenir API de recette + comptes synthétiques, puis exécuter les matrices Android/iOS. Aucun commit/push/build EAS/déploiement.

## Nettoyage projet mobile — 14 décembre 2026

- ✅ CLEANUP-02 — Retirer les ressources Android générées et modules TypeScript sans référence, alléger le shell sans modifier le comportement, préserver tous les changements Git antérieurs. 26 fichiers retirés (422 994 octets); aucun asset actif ni aucune dépendance supprimés.
- ✅ Vérifications : typecheck normal et strict, 13/13 suites, Expo install-check, exports Android/iOS, diff checks.
- ⚠️ Restent ouverts : Expo Doctor 17/18 (configuration native mixte), `npm audit` 23 avis (2 hauts, 21 modérés), recette appareil/natif et critères de publication suivis dans les rapports Phase 15.
- Rapport : `docs/PROJECT_CLEANUP_REPORT.md`. Aucun commit, push, build EAS ou déploiement.
## Correction My Children — 14 décembre 2026

- ✅ Cause corrigée : `darkMode` était omis lors du rendu de `StudentsScreen`, qui retombait sur Light Mode. La page reçoit maintenant le thème global.
- ✅ Palette de l'écran : surfaces, textes, placeholders, bordures et accents élèves dérivés des tokens Light/Dark; accents de marque élèves passés au vert. Cartes espacées de 12 dp.
- ✅ Contrôle global ciblé : aucun autre écran vérifié n'a présenté de mélange Light/Dark confirmé; couleurs fonctionnelles (information, statut, erreur) restent sémantiques.
- ✅ TypeScript, contrastes, i18n, 11 suites métier, `git diff --check` et `git diff --cached --check` exécutés avec succès.
- ⚠️ Rendu visuel appareil FR/EN Light/Dark à confirmer sur appareil/émulateur après installation du build de développement.

## Vérification globale des écrans — 14 décembre 2026

- ✅ Corrections de thème confirmées : Header, erreur Vie scolaire, Menu, Home, Login/Configuration, Profil, icône par défaut; props de thème requises pour éviter les oublis.
- ✅ TypeScript, 13 suites existantes, `test:theme`, contrastes, i18n, exports Android/iOS et diff checks réussis.
- ⚠️ `expo-doctor` 16/18 (configuration native mixte; vérification React Native Directory bloquée réseau); `expo install --check` valide le cache local uniquement.
- ❌ Recette visuelle/fonctionnelle sur appareil et matrice responsive bloquées : ADB et appareil non accessibles dans la session.
- Rapport : `docs/GLOBAL_SCREENS_VALIDATION_REPORT.md`. Aucun changement backend, API, permission ou feature flag; aucun commit, push, build EAS ou déploiement.

## Finalisation premier lancement — état du 15 décembre 2026

- [x] TypeScript et 14 suites automatisées vérifiés.
- [x] Expo install-check réalisé en mode hors ligne avec avertissement sur la carte locale.
- [x] Exports JavaScript Android/iOS vérifiés avec `--no-bytecode`.
- [ ] Recette parent/élève en préproduction avec comptes fictifs autorisés.
- [ ] Validation cryptographique d’un AAB signé EAS et comparaison du certificat.
- [ ] Validation native iOS et TestFlight.
- [ ] Contrôles en ligne Expo Doctor, npm audit, stores et Git lorsque disponibles.
- [ ] GO de production Android et iOS.

Détail : `docs/FINAL_RELEASE_REPORT.md` et `docs/LAUNCH_CHECKLIST.md`.

## Typographie globale et homogénéité Accueil — 15 décembre 2026

- ✅ Ajouter Inter local 400/500/600/700, chargement avant l’UI, tokens typographiques réutilisables et test test:typography.
- ✅ Partager les titres et liens de section sur le tableau de bord, rendre les cartes rapides adaptatives et corriger un libellé répété du sélecteur élève.
- ⚠️ Captures Android/iOS et vérification visuelle sur appareil restent à réaliser. Le problème de synthèse devoirs est localisé au statut HTTP 404 côté client, sa cause serveur n’est pas confirmée.
- Aucun commit, push, build EAS ou déploiement.

## Organisation Menu / Profil — 15 décembre 2026

- ✅ Déplacer dans le Menu la carte Compte avec Politique de confidentialité et Se déconnecter; confirmation localisée, icônes et couleurs thème-aware.
- ✅ Retirer du Profil la section Compte et les actions légales/de session. La logique centrale de purge et de révocation reste appelée depuis Menu, sans effacer langue ni apparence.
- ✅ Ajouter le libellé FR/EN Sign out et renommer les sections Menu en Fonctionnalités et navigation, Préférences et Compte. Version dynamique conservée seulement au pied du Menu.
- 🧪 TypeScript, tests profile/i18n/navigation/auth/theme vérifiés. Adresse HTTPS configurée: https://campusflow.ma/privacy-policy. Vérification publique non concluante depuis cet environnement (DNS `Hôte inconnu`); validation tactile et parcours parent/élève sur appareil toujours à faire. Point 05 de `docs/LAUNCH_CHECKLIST.md` reste partiel, progression générale maintenue à 1/13.
- Aucun commit, push, build EAS ou déploiement.

## Harmonisation des icônes du Menu — 15 décembre 2026

- ✅ Navigation, paramètres Langue/Apparence et Compte utilisent CampusIcon/AppListItem, un fond de tuile cohérent et les dimensions des tokens (40/20/12/12 dp).
- ✅ Couleurs des entrées standard unifiées au vert sémantique; tons destructifs rouge clair/sombre dédiés et centralisés. La logique commune AppListItem respecte les couleurs explicites d’icône, y compris avec la variante destructive.
- ✅ `test:profile` 35 assertions, `test:contrast`, `test:theme`, `test:i18n` et TypeScript réussis. Contrastes graphiques 4,88:1 et 6,26:1 pour les icônes standard, 3,95:1 et 4,84:1 pour la déconnexion.
- ⚠️ Point 05 de `docs/LAUNCH_CHECKLIST.md` reste partiel jusqu’au rendu visuel Android/iOS Light/Dark FR/EN et à la validation réelle des parcours. Progression générale conservée à 1/13.
- Aucun commit, push, build EAS ou déploiement.
