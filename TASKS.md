# Suivi des phases CampusFlow

Le suivi détaillé et les critères des 15 phases sont dans [docs/TASKS.md](docs/TASKS.md). Le rapport UX initial est dans [docs/UX_AUDIT.md](docs/UX_AUDIT.md); le rapport général et l’état initial Expo sont dans [docs/AUDIT_REPORT.md](docs/AUDIT_REPORT.md).

## État actuel

- ✅ Phase 01 — audit global et état initial réalisés.
- ✅ Phase 02 — Design System centralisé; contrôle visuel terrain reste à faire.
- ✅ Phase 03 — composants UI partagés et migrations prioritaires; contrôle visuel terrain reste à faire.
- 🧪 Phase 04 — profils parent/élève implémentés; essais API/appareil restent ouverts.
- 🧪 Phase 05 — implémentation validée par l’utilisateur; vérifications appareil restent ouvertes.
- 🧪 Phase 06 — Implémentation technique validée; parcours API/SecureStore/clavier sur appareils restent ouverts.
- 🧪 Phase 07 — HomeScreen amélioré et contrôles statiques/exports réussis; validation visuelle/API de démonstration en attente.
- ⏳ Phases 08 à 15 — non commencées.

**Progression par phases :** 3/15 phases clôturées (20 %); Phases 04 à 07 implémentées avec validations terrain restantes; 8 phases à venir; 0 bloquée.

**Dernière étape réalisée :** Phase 07 — chargement indépendant des blocs Home, retries ciblés et conservation des données après erreur d’actualisation.
**Étape en cours :** Phase 07 — code et contrôles automatisés terminés; API réelle et revue visuelle à effectuer. Aucun appareil Android n’est connecté.
**Prochaine action :** présenter le rapport Phase 07 et attendre validation explicite avant la Phase 08.
**Limites :** Expo Doctor 16/18 (schéma `android.usesCleartextTraffic` et propriétés natives non synchronisées); aucun appareil iOS/Android détecté. Signature Android et autorisations backend P0 toujours ouvertes.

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

Fichiers Phase 05 : src/navigation/routes.ts, src/navigation/useAppNavigation.ts, src/navigation/activeTab.ts, src/components/BottomNavigation.tsx, src/components/PageHeader.tsx, src/features/menu/screens/MenuScreen.tsx, src/app/MobileApp.tsx.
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
