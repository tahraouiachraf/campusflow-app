# Phase 16.3 — intégration mobile Exercices et devoirs

Date : 13 décembre 2026 — implémentation mobile et vérifications automatiques locales réalisées; validation API de recette/appareils restante.

## Portée

Le module parent/élève est intégré sous Vie scolaire, avec les routes centrales homework et homeworkDetail. Aucun nouvel onglet inférieur n’est ajouté. L’accès est contrôlé par MOBILE_FEATURES.homework, indépendant de MOBILE_FEATURES.grades, qui reste inchangé à false. Aucun code backend, contrat, configuration native, secret, build natif, commit, push ou déploiement n’est modifié.

## Architecture et contrat

- src/features/homework/homework.types.ts reflète les champs confirmés id, title, instructions, subject, subject_id, classroom, due_on, completed, comment, status et can_update_progress; les statuts sont pending, completed et overdue.
- homeworkApi.ts réutilise apiRequest. Le client partagé gère le préfixe /api/v1, le Bearer, le timeout, les erreurs et AbortSignal.
- HomeworkScreen.tsx charge séparément synthèse et liste, filtre par statut/matière, pagine, déduplique, annule les requêtes périmées et masque les données hors scope.
- HomeworkDetailScreen.tsx présente les consignes et le suivi. L’édition exige à la fois le flag d’environnement et can_update_progress. Commentaire limité à 500 caractères; les soumissions doubles sont bloquées.
- HomeworkSkeleton.tsx contient des skeletons distincts pour synthèse, liste et détail.
- SchoolScreen.tsx réutilise la sélection globale. Parent sans enfant et élève sans inscription passent par les états existants. L’élève n’a pas de sélecteur. En cas de plusieurs enfants, la sélection ferme le détail et recharge le scope choisi.
- useAppNavigation garde routes et rôles; le détail appartient à Vie scolaire. Le conteneur de liste garde sa clé entre liste et détail afin de préserver l’état et le scroll.

## API utilisée

Les quatre routes validées sont GET /schools/{school}/students/{enrollment}/homework, GET /schools/{school}/students/{enrollment}/homework/summary, GET /schools/{school}/students/{enrollment}/homework/{homework} et PUT /schools/{school}/students/{enrollment}/homework/{homework}/progress. L’année est passée selon le contrat.

Les compteurs sont ceux de la synthèse serveur; pending_count exclut les retards. Le statut n’est jamais recalculé sur le téléphone. due_on est formaté comme date civile locale sans parsing UTC. Toute mise à jour envoie le commentaire courant; null/valeur vide sert seulement à l’effacement demandé selon le contrat. Confirmation après réponse réelle du serveur.

## Feature flags et production

- Development et preview activent homework avec EXPO_PUBLIC_HOMEWORK_ENABLED=true.
- eas.json met homework et homeworkProgress à false en production.
- Progression désactivée par défaut également en dev/preview (EXPO_PUBLIC_HOMEWORK_PROGRESS_ENABLED=false). Une activation est réservée à une recette explicite avec comptes autorisés.
- Aucune écriture de test en production; aucun rôle hors Parent/Élève autorisé. Le serveur reste l’autorité finale.

## Limite du filtre matière

Aucun catalogue complet de matières n’est exposé par les documents API fournis. Les options affichées proviennent seulement des devoirs réellement chargés et l’interface explique qu’elles s’enrichissent au fil des pages; elles ne sont pas présentées comme exhaustives. Le filtre transmis utilise subject_id. Il faudra une source de référentiel validée avant d’annoncer une liste complète.

## Résultats des vérifications exécutées

- TypeScript strict : npm run typecheck — succès.
- Vérificateur dédié : npm run test:homework — 59 assertions réussies.
- Suites existantes : test:api-client, test:server-url, test:navigation, test:auth, test:home, test:school, test:finance, test:messages, test:profile, test:feedback, test:contrast, test:i18n — succès.
- Expo : npx expo install --check — dépendances à jour.
- Expo Doctor : 16/18. Deux alertes préexistantes, non modifiées : android.usesCleartextTraffic rejeté par le schéma Expo; propriétés orientation/icon/splash/userInterfaceStyle/ios/android/plugins dans app.json non synchronisées en présence de dossiers natifs.
- Export JavaScript : Android succès (bundle ~3,18 Mo), iOS succès (~3,17 Mo). Ce ne sont pas des builds natifs.
- git diff --check et git diff --cached --check : succès; aucune modification indexée.

## Tests et limites

- test:homework : 59 assertions locales via Node/TypeScript; couvre utilitaires, dates/statuts, routes/permissions, flags, chemins et paramètres API, payloads, contexte, traductions.
- Le script n’est pas un E2E de rendu React Native. Parcours UI détaillés, erreurs réseau pilotées et rendus restent à confirmer sur appareil.
- Aucun appareil Android/iOS ni API de recette authentifiée n’a été utilisé. Disponibilité des routes et permissions backend ne sont pas attestées ici.
- Chargement, liste vide, erreurs de synthèse/liste/pagination/détail restent différenciés. Une route absente est une erreur, jamais une liste vide.

## Fichiers

Créés : src/features/homework/homework.types.ts, homeworkApi.ts, homework.utils.ts, HomeworkSkeleton.tsx, HomeworkScreen.tsx, HomeworkDetailScreen.tsx, verify-homework.cjs et ce rapport.

Modifiés : src/app/MobileApp.tsx, src/config/app.ts, eas.json, src/features/school/screens/SchoolScreen.tsx, src/navigation/routes.ts, src/navigation/useAppNavigation.ts, src/types.ts, src/i18n/translations/en.ts, package.json, TASKS.md, docs/TASKS.md, docs/PLAN-ACTION.md, docs/ARCHITECTURE.md, docs/DESIGN_SYSTEM.md, docs/UX_AUDIT.md et docs/AUDIT_REPORT.md.

Le fichier préexistant docs/EXERCISES_HOMEWORK_AUDIT.md est conservé sans modification.

## Préconditions avant activation production

1. Déployer/valider les routes uniquement en recette.
2. Tester en lecture les comptes parent de test (0/1/plusieurs enfants) et élève, ainsi que 401/403/404, pagination et changement de contexte.
3. Vérifier les écritures true/false et conservation/effacement de commentaire en recette.
4. Vérifier Light/Dark, tailles d’écran Android/iOS.
5. Décider d’une activation production seulement après validation backend séparée.

Phase 16.4 : voir la mise à jour ci-dessous. Accueil et summary partagé ajoutés.

## Mise à jour — Phase 16.4 (13 décembre 2026)

- Accueil : nouvelle section Exercices et devoirs entre l’emploi du temps et l’assiduité, conditionnée par un profil scolaire sélectionné et le feature flag. La section montre les compteurs du serveur, jusqu’à deux échéances ordonnées par le serveur, leurs matières, titres, dates civiles et statuts, avec accès au détail et à « Voir tout ».
- Synthèse : chargement centralisé dans MobileApp et partagé entre Home et HomeworkScreen; aucun chargement de liste paginée n’est utilisé pour produire les compteurs. Réessai ciblé, erreur indépendante, conservation de la dernière valeur valide pour le même scope. Les réponses tardives sont ignorées si le scope/session change; annulation des lectures à la sortie de routes concernées. Pas de requête si le flag, l’année ou l’inscription manque.
- Navigation : le détail ouvert depuis Home revient à Home; celui ouvert depuis la liste revient à la liste. L’état du composant liste conserve les filtres et le scroll. Une ouverture directe depuis Home ne charge pas la liste en arrière-plan. Après enregistrement, le récapitulatif est relancé et la liste est actualisée pour le parcours provenant de la liste.
- Composant partagé HomeworkSummaryCard utilisé dans Home et HomeworkScreen; styles, statuts, date et compteurs ne sont plus dupliqués. Les flags production et écriture ne sont pas modifiés.
- L’accueil ne présente le résumé que lorsqu’un profil élève est sélectionné; les cas parent sans enfant et compte élève sans dossier n’envoient aucune requête Homework. Les rôles et la sélection globale existants restent utilisés.
- Traductions FR/EN complétées pour les libellés du résumé. Aucun contenu pédagogique fourni par serveur n’est traduit.
- Vérifications appareil/API authentifiée non exécutées dans cet environnement; ne vaut pas validation recette. Détails et décisions dans docs/HOMEWORK_FINAL_VALIDATION.md.
