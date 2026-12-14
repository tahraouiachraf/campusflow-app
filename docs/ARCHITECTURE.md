# CampusFlow — architecture cible et état actuel

## État audité

Application React Native 0.81 / Expo SDK 54 / TypeScript strict. L’entrée Expo est index.ts, qui enregistre src/MobileApp.tsx; App.tsx est un simple relais. MobileApp.tsx compose providers, session, appels API et écrans; depuis Phase 05, les destinations passent par la route canonique useAppNavigation.

Le code est organisé par fonctionnalités sous src/features, avec les composants transversaux sous src/components et src/shared. Les destinations sont centralisées dans src/navigation/routes.ts; useAppNavigation porte la route, les gardes, la pile de retour et le retour Android. Aucune bibliothèque externe de navigation n’est utilisée. Les services métier restent près de leur feature; les tests dédiés sont encore limités.
Le code est réparti entre src/app, src/features, src/shared, src/components et les façades api.ts, types.ts, utils.ts, theme.ts et i18n. MobileApp.tsx compose session, données, notifications et écrans; le contrôleur des destinations a été extrait vers src/navigation/useAppNavigation.ts. Les écrans finance restent en lecture seule; les reçus PDF ont été retirés. La couverture de tests et le lint restent limités.

Les changements Git staged et unstaged préexistants ont été inventoriés et doivent rester intacts; aucune réinitialisation ou remise à zéro ne sera utilisée.

## Architecture cible progressive

src/
  app/                 composition racine et providers
  config/              environnement et constantes de configuration
  navigation/          routes, destinations et contrôleur de navigation
  features/
    auth/ onboarding/ home/ menu/ profile/
    students/ school/ finance/ reports/
  shared/
    components/ hooks/ types/ utils/
  theme/               tokens, palettes et styles
  services/
    http/               client HTTP commun et erreurs réseau
    storage/            session sécurisée et préférences
    notifications/      intégration Expo notifications
  i18n/                 provider et dictionnaires fr/en

Un dossier ne sera ajouté que lorsqu’il reçoit du code réel. Les services métier resteront près de leur feature; les services globaux ne porteront que des préoccupations transversales.

## Principes de migration

- Migrer un lot autonome à la fois; garder des exports de compatibilité tant que les consommateurs ne sont pas basculés.
- Conserver endpoints, payloads, formats et autorisations API.
- Garder les identifiants iOS/Android et l’ID EAS existants.
- Séparer les responsabilités sans changer l’UX ou les flux de session.
- Après chaque lot : npm run typecheck, résolution des imports et test/build pertinent.
- La navigation reste fondée sur le contrôleur local actuel tant que l’ajout d’une bibliothèque n’est pas justifié.

## Correspondance cible

| Actuel | Cible progressive |
|---|---|
| src/app/MobileApp.tsx (façade src/MobileApp.tsx) | AppProviders, MobileAppShell et contrôleur src/navigation/ à extraire |
| src/api.ts | src/services/http/apiClient.ts, types sous src/shared/types/, services auth/school/finance par feature; barrel historique temporaire |
| src/types.ts | src/shared/types/ pour transversaux, puis types métiers dans src/features/*/types/ |
| src/utils.ts | src/shared/utils/ classés par dates, montants, chaînes et présentation |
| src/theme.ts | src/theme/ avec tokens, palettes et styles, puis barrel src/theme.ts |
| src/i18n.tsx | src/i18n/LanguageProvider.tsx, translations/fr.ts, translations/en.ts, barrel historique |
| src/components/Shared.tsx | primitives séparées dans src/shared/components/, barrel temporaire |
| src/screens/*.tsx | Réexports historiques supprimés après vérification de l’absence de consommateurs; les écrans actifs vivent sous src/features/<feature>/screens/ |

## Risques techniques repérés

- MobileApp.tsx porte une grande quantité d’état et d’effets; déplacer uniquement le fichier ne réduirait pas son couplage.
- apiRequest utilise XMLHttpRequest, adapté à React Native; ne pas remplacer par fetch sans test.
- Les types API et types d’écran sont importés directement par plusieurs écrans.
- theme.ts expose un gros proxy de styles utilisé par presque toutes les vues; le découper requiert un barrel stable.
- L’internationalisation associe dictionnaire, provider et composant Text.
- L’absence de test runner impose de construire d’abord une couverture minimale avant les migrations larges.

## État

- Audit structure/configuration : démarré.
- Documentation : rangée sous docs/ avec README et architecture rédigés.
- Vérifications précédentes : TypeScript, Expo config, export Metro Android et git diff --check. `npx expo-doctor` s’exécute, mais signale deux problèmes de configuration : champ `android.usesCleartextTraffic` non reconnu et propriétés app.json non resynchronisées vers les dossiers natifs. Aucun test runner ni linter n’est déclaré.
- Les écrans sont organisés par feature (auth, onboarding, home, menu, profile, students, school, finance, reports). Les anciens wrappers `src/screens` ont été supprimés après recherche des imports statiques/dynamiques et routes : aucun consommateur interne n’existait. La façade publique `src/MobileApp.tsx` reste utilisée par `index.ts` et `App.tsx`. Restent à migrer seulement dans un lot dédié : séparation session/app shell et extraction du contrôleur de transitions; les types métier et styles globaux sont partiellement extraits. Expo Doctor signale la convention `src/app` d’Expo Router; `expo-router` n’est pas une dépendance et le bundle continue d’utiliser l’entrée personnalisée `index.ts`.

## Navigation centralisée — Phase 05 (10 décembre 2026)

Les destinations typées et leur présentation sont déclarées dans src/navigation/routes.ts. useAppNavigation est la source de vérité de la page affichée; il applique les gardes parent/élève, Transport et Notes, maintient la pile, restaure le scroll au retour et traite le Retour Android. BottomNavigation dérive son onglet de la route et laisse Finance sans sélection artificielle. PageHeader mutualise les en-têtes des destinations secondaires. Les états menuOpen et showSettings restent des états de présentation.

## Authentification et session — Phase 06 (10 décembre 2026)

- `src/features/auth/services/authApi.ts` conserve les endpoints `/auth/login`, `/me`, `/schools`, `/auth/logout` et `/auth/password`, sans changement de payload.
- `src/app/MobileApp.tsx` orchestre restauration, établissement, profil, session et navigation post-login. `expo-secure-store` reste le seul stockage du jeton; préférences non sensibles dans AsyncStorage; le mot de passe n’est jamais persisté.
- La langue et le thème enregistrés sont restaurés au démarrage avant de quitter le chargement de démarrage. La session existante est validée avec `/me` et `/schools`. Un réseau indisponible ou un 403 n’efface pas le jeton; un 401 le révoque localement.
- La déconnexion invalide une génération de session, purge utilisateur, école, données scolaires/financières/messages et navigation, efface les champs sensibles, puis tente la révocation API sans attendre. Les tâches async vérifient la génération avant d’écrire dans l’état, afin d’ignorer une réponse de l’ancien compte.
- Une liste des jetons invalidés évite les purges/réinitialisations répétées quand plusieurs requêtes retournent simultanément 401. Une erreur 403 conserve la session générale.
- `src/features/auth/authenticationRules.ts` contient les contrôles requis et la classification d’erreurs sans texte backend brut; `npm run test:auth` vérifie ces règles isolément.
- `AuthenticationScreen.tsx` compose `AppInput`, `AppIconButton` et `AppButton`; `AppFooter` et `config/legalLinks.ts` restent partagés pour le lien officiel de confidentialité et la version du profil.

Aucun refresh token n’est inventé, car l’API locale ne déclare pas ce contrat. Les tests de session réelle, SecureStore par plateforme, clavier/autofill et réponse tardive restent à vérifier sur appareils et environnement de test.

## Phase 07 — HomeScreen et tableau de bord

HomeScreen assemble les blocs depuis les données déjà chargées par MobileApp : emploi du temps récurrent (classe sélectionnée), assiduité mensuelle, synthèse financière de l’inscription sélectionnée et deux messages récents. Aucun endpoint ni dépendance n’a été ajouté. Les requêtes emploi du temps et messages publient leurs résultats indépendamment pour éviter qu’une réponse lente bloque l’autre aperçu. Les erreurs disposent d’un retry propre à leur bloc; les réponses retardées sont ignorées selon la portée de session/école et l’inscription.

Le parent voit l’aperçu scolaire uniquement après sélection/auto-sélection d’un enfant; l’aperçu de l’emploi du temps disparaît sans inscription sélectionnée. Le résumé d’assiduité distingue absences justifiées et non justifiées. Les factures à échéance sont filtrées par solde positif et statut non annulé. Le tableau conserve les dernières données valides si une actualisation du bloc échoue.

Sources existantes, sans changement de contrat : `fetchTimetable` (`/schools/{schoolId}/timetable?year=…`), `fetchStudentAttendance` (`/schools/{schoolId}/students/{enrollmentId}/attendance?year=…&from=…&to=…`), `fetchStudentFinance` (`/schools/{schoolId}/students/{enrollmentId}/finance?year=…`) et `fetchSchoolMessages` (`/schools/{schoolId}/messages`). Le compteur non lu est réutilisé de la réponse messages déjà chargée et reste commun au Header et à BottomNavigation.


Phase 07 : les erreurs affichent une action de relance propre à chaque bloc (emploi du temps, assiduité, finances, messages). Cela remplace la limitation de rafraîchissement global mentionnée dans la première note UX.

## Phase 08 — données et affichage du module scolaire

- `MobileApp` garde l’orchestration des services et les scopes utilisateur/établissement/année/dossier. Les réponses transport ont un scope séparé utilisateur/établissement/année/mois et ne deviennent visibles que si le scope courant correspond.
- Transport est chargé indépendamment. Son échec ou retry ne bloque pas le planning, les messages ni le reste de Vie scolaire; la garde `services.manage` est conservée.
- Le planning API étant récurrent, `TimetableScreen` groupe par jour, trie les horaires valides et affiche les détails disponibles. Il ne fabrique pas de séances datées ni de statut à partir de l’horloge.
- Le calendrier assiduité utilise seulement les événements `AttendanceItem` du mois courant; les jours vides sont neutres. Le tri/filtering reste local. Le champ `justified` distingue les absences sans mutation.
- `SchoolProfileCard`, `SchoolProfileState`, `EmptyState`, composants Skeleton, `CampusIcon`, `PageHeader` et `SchoolPalette` sont réutilisés. Pas de nouvelle dépendance ou endpoint.

## Phase 08.1 — Portées et états du module scolaire

Les collections de planning, d’assiduité et de transport sont exposées uniquement si leur clé de portée correspond au contexte courant. Le planning est scoppé par utilisateur/établissement/année/profil; l’assiduité ajoute l’inscription de l’élève et le mois; le transport ajoute le mois et respecte `services.manage`. Une réponse d’erreur lors d’un rafraîchissement de même portée ne remplace pas les dernières lignes réussies. Un changement de portée invalide l’ancien résultat avant affichage. Les états de chargement et d’erreur restent propres à chaque bloc, sans contrat API supplémentaire.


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
## Phase 10 — Messages et notifications

Le screen `MessagesScreen` repose sur `fetchSchoolMessages` et `fetchUnreadMessages`, sans nouvelle route. Le total non lu est toujours le champ `unread_count` fourni par le serveur. Une fonction partagée formate les badges et maintient la même règle dans le Header, la navigation et le Menu. La recherche est locale aux pages chargées; le screen annonce cette limite. Les réponses de filtre/pagination et les destinations de notification sont vérifiées contre le scope de session et les établissements accessibles.

Limites API observées : pas de route marquer lu, pas de modèle/endpoint de notifications persistantes, pas de données de nom d’expéditeur individuel, pièces jointes ou réponse. Les notifications présentes sont locales et déclenchées à partir des messages réels; aucun token serveur ni push distant n’est configuré. Le refus de permission ne bloque pas l’usage de l’inbox.

## Phase 11 — Profil et Account

`ProfileScreen` reçoit le profil de session, l’établissement actif et `profileType` issu de `resolveMobileAccountProfile(school.roles)`. La seule nouvelle présentation dérive de données déjà disponibles : rôle parent/élève et e-mail non vide; aucun nouvel appel API n’est créé. Les lignes username/ID et établissement ne sont pas réintroduites dans les informations personnelles; nom/photo/établissement restent sur la carte partagée du Menu.

La politique utilise `config/legalLinks.ts`, qui lit `Constants.expoConfig.extra.privacyPolicyUrl` et n’accepte que les URL publiques HTTPS valides. Le footer Login et le Profil partagent la même configuration. Le footer d’application lit d’abord `expo-application`, ensuite la version Expo, et enfin n’affiche que la marque.

La déconnexion appelle le handler unique de `MobileApp`: invalide les réponses de session via generation, nettoie SecureStore et toutes les données utilisateur locales, remet la navigation à Home (Login après absence de token), puis tente `/auth/logout` sans attendre le réseau. Les clés de thème et de langue sont des préférences AsyncStorage indépendantes et restent conservées. Aucun contrat d’API, rôle, permission ni config native n’a changé.
## Phase 12 — États d’interface, Skeletons et animations

SkeletonAnimationProvider partage le mouvement réduit système et une valeur animée entre les Skeletons. Le cycle s’arrête sans Skeleton, en arrière-plan ou lorsque Reduce Motion est activé. Couleurs et durées viennent du thème (Shimmer 1 600 ms, fade 180 ms).

FeedbackStates centralise chargement accessible, erreurs réessayables, accès refusé et offline uniquement si la connectivité est confirmée. EmptyState garde son export historique, accepte des actions optionnelles et utilise les couleurs sémantiques Light/Dark. Les écrans conservent leurs Skeletons et chargements indépendants; une actualisation ne remplace pas les données.

Confirmations existantes inchangées; aucun Toast, délai, stockage ou dépendance ajoutés. L’autorisation backend P0 reste hors périmètre mobile. Expo Doctor conserve deux alertes préexistantes; aucune configuration native changée.
Les bundles JavaScript Expo Android et iOS ont été exportés avec succès à 1 020 modules par plateforme. Ces exports ne valident pas le build natif ni le rendu sur appareil.

## Phase 13 — API, annulation et sécurité

`src/services/http/apiClient.ts` demeure le transport XHR commun. Il définit le délai de 25 s, accepte le `signal` RequestInit, distingue les annulations explicites et timeout, et détache les listeners au règlement. Les services scolaires propagent le signal seulement aux GET possédés par un effet; pagination/refresh manuels restent des opérations indépendantes. `MobileApp.tsx` conserve ses guards génération/alive/scope comme protection contre les réponses tardives. Aucun cache ou dedupe global ne peut partager des données par inadvertance entre utilisateurs, établissements, années et élèves.

Les sessions restent dans SecureStore; préférences/configuration non sensibles en AsyncStorage; données métier uniquement en mémoire. Le démarrage vérifie désormais le protocole de l’URL serveur avant de restaurer une session. Aucun endpoint, payload, retry, rôle ou permission n’a été ajouté. L’isolation des données et la signature de release restent des preuves externes P0, détaillées dans `docs/SECURITY_AUDIT.md`.


## Module mobile Homework — Phase 16.3

Le domaine src/features/homework contient contrats, service API via apiRequest, utilitaires, skeletons et écrans. SchoolScreen expose l’accès selon flag; MobileApp transmet session, établissement, année, inscription et navigation. useAppNavigation garde homework/homeworkDetail et le retour préserve le conteneur liste. Requêtes annulables et scoppées à l’inscription. Aucun changement backend. Détails : docs/HOMEWORK_MOBILE_IMPLEMENTATION.md.

## Phase 16.4 — Résumé de devoirs partagé

MobileApp détient un seul état de synthèse indexé par le périmètre utilisateur/école/année/inscription et le partage avec HomeScreen et HomeworkScreen. Seules les routes Home, homework et homeworkDetail peuvent démarrer GET /homework/summary; la garde de flag et la présence d’une inscription précèdent l’appel. Les données obsolètes de scope/session ne sont jamais rendues ni appliquées. HomeworkSummaryCard rend les compteurs et, sur Home, au plus deux éléments upcoming_homework dans l’ordre serveur. Le détail garde l’origine via l’historique de navigation; la liste n’est pas chargée derrière un détail ouvert depuis Home. Aucun cache persistant ajouté.

## Consolidation finale — 14 décembre 2026

- Drapeaux Homework restent dev/preview activables, écriture désactivée par défaut, production lecture/écriture désactivées; grades désactivés.
- Configuration Expo corrigée uniquement pour retirer la propriété non reconnue `android.usesCleartextTraffic`; le manifeste Android principal conserve `false`. Les dossiers natifs existants restent la source effective de l’artefact tant qu’une synchronisation contrôlée n’est pas décidée.
- `expo-print` et `expo-sharing` ont été retirés après recherche exhaustive sans référence applicative.
- État de release et limites : `docs/FINAL_PROJECT_STATUS.md` et `docs/PRODUCTION_READINESS_REPORT.md`.

## Phase 15.4.0 — harmonisation de marque verte (14 décembre 2026)

L’identité mobile, les assets, les tokens Light/Dark et les rapports sont mis à jour. Les contrôles locaux réussis : typecheck, 13 suites, Expo install-check, exports JavaScript Android/iOS. Expo Doctor reste à 17/18 (configuration native Expo non synchronisée); audit npm : 23 (0 critique, 2 élevés, 21 modérés). Aucun appareil ADB connecté; rendu natif Light/Dark non vérifié sur appareil. L’index Git comporte du staging partiel de fichiers de cette intervention, conservé après blocage du contrôle automatique sur une réinitialisation globale. Aucun commit/push/build/déploiement. Références : `docs/BRAND_HARMONIZATION_REPORT.md`, `docs/BRAND_ASSETS_INVENTORY.md`.

## Nettoyage des références — 14 décembre 2026

Le shell utilise `bottomTabForRoute` depuis `src/navigation/routes.ts`; aucun consommateur ne dépendait de `src/navigation/activeTab.ts` ou des libellés historiques `navigationLabels.ts`, désormais retirés. Les anciens `FinanceScreen`, `ReportsScreen` et `MonthlyFinanceGrid` n’étaient pas routés/importés et ont été supprimés; les parcours actifs StudentFinance et la définition partagée FinanceReport restent conservés. Voir `docs/PROJECT_CLEANUP_REPORT.md` pour les tailles et contrôles.