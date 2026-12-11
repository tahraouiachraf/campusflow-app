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
