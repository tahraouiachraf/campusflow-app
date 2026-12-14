# CampusFlow — Phase 16.4 : validation finale Homework

Date : 13 décembre 2026

## Résultat d’implémentation

- Intégration Home après Emploi du temps et avant Présences. Accès « Voir tout » et ouverture des lignes d’échéance. Maximum deux échéances présentées, dans l’ordre reçu du serveur, avec matière, titre, date civile, statut et icône. Les compteurs sont les champs total_count, pending_count, completed_count, overdue_count de l’endpoint summary; aucun calcul depuis la page paginée.
- HomeworkSummaryCard partagé entre Home et la liste. Le résumé est chargé et possédé par MobileApp, ce qui évite les appels identiques Home/School. Le chargement n’a lieu que si le module est activé, l’utilisateur et session sont présents, une école/année et une inscription valide sont sélectionnées, et la route est Home/list/detail.
- Erreur ciblée avec réessai; données précédentes conservées seulement pour le même scope. Les changements de scope, de session ou de route annulent les lectures; une réponse tardive de l’ancien scope est ignorée. Un 401 expire la session. Aucune donnée n’est mise en cache de façon persistante.
- Le détail ouvert depuis Home revient à Home; celui depuis la liste revient à la liste. La liste conserve filtres et scroll; elle n’est pas appelée derrière un détail Home. Enregistrer depuis un détail provoque l’actualisation de la synthèse et de la liste pour les parcours de liste. L’API renvoie l’état sauvegardé affiché par le détail.
- Écriture toujours soumise au feature flag, à can_update_progress et aux règles serveur existantes. Aucun changement backend, flag de production, flag grades, route métier, configuration native ou signature.

## Fichiers Phase 16.4 modifiés

- src/app/MobileApp.tsx — état partagé, appel summary sous scopes, callbacks Home/Vie scolaire, déconnexion/401.
- src/features/home/screens/HomeScreen.tsx, src/features/home/components/HomeDashboardSections.tsx — props et section Home.
- src/features/homework/HomeworkSummaryCard.tsx — nouveau composant résumé réutilisable.
- src/features/homework/HomeworkScreen.tsx, src/features/school/screens/SchoolScreen.tsx — partage summary, refresh et origine détail.
- src/i18n/translations/fr.ts, src/i18n/translations/en.ts — libellés de résumé.
- src/features/home/verify-home.cjs, src/features/homework/verify-homework.cjs — couverture d’intégration et de synchronisation.
- Docs d’implémentation, architecture, design system, UX, audit, plan et checklist de release.

## Vérifications automatisées

- npm run test:homework : 81 assertions passées après ajout des contrôles d’intégration.
- npm run test:home : 25 assertions passées.
- npm run test:i18n : 219 clés littérales inspectées, aucun mapping FR/EN manquant détecté.
- npm run typecheck : réussi.
- Toutes les suites du projet : réussies (API client 11, server URL 8, navigation 25, auth 14, Home 25, school dont 12 scénarios de non-régression, finance 16, messages 33, profile 27, feedback 33, contrastes, i18n, Homework 81).
- npx expo install --check : dépendances conformes.
- npx expo-doctor : 16/18; deux avertissements préexistants documentés ci-dessous.
- Exports JavaScript Expo : Android 3,19 Mo (1 027 modules), iOS 3,17 Mo (1 027 modules); pas des builds natifs.
- git diff --check et git diff --cached --check : aucune erreur; index non modifié.

## Recette et décisions

- Aucune session API de recette authentifiée ni appareil/émulateur Android/iOS n’a été mobilisé dans cette phase. Les captures réelles, parcours VoiceOver/TalkBack, changement de profil en réseau réel, réponses 401/403/404/timeout et isolation ne sont donc pas validés en terrain.
- Recette : NO GO pour recette complète tant qu’un environnement recette autorisé et des appareils ne sont pas vérifiés. L’implémentation automatisée est prête à être soumise à cette recette après les contrôles techniques locaux.
- Production : NO GO. Les flags production et écriture restent désactivés. Activation conditionnée au déploiement/validation autorisés des API, tests authentifiés Parent/Élève et multi-enfants, isolation, tests d’écriture en recette, appareils Android et iOS, Light/Dark, FR/EN, concurrence MySQL et résolution des anomalies bloquantes Phase 15 et risques P0. Aucun test d’écriture en production.

## État des risques et limites

- Catalogue de matières exhaustif toujours indisponible côté contrat consulté; le filtre reste explicitement alimenté par les devoirs chargés.
- Expo Doctor demeure à 16/18 selon la vérification Phase 16.3, avec les deux avertissements préexistants sur android.usesCleartextTraffic et les propriétés natives non synchronisées en CNG; aucune configuration native n’est modifiée ici.
- Risques P0 d’isolation backend et de signature de release, ainsi que les vulnérabilités npm audit consignées antérieurement, restent ouverts.
- Aucun commit, push, build cloud, déploiement ou publication. L’index Git n’est pas modifié.

## Vérification visuelle et terrain

Aucune capture ni vérification visuelle sur émulateur/appareil n’a été produite pendant cette Phase 16.4; les contrôles ci-dessus valident le code et le bundling seulement. Aucun appel à l’API de production ni test d’écriture production n’a été lancé. Les essais requis pour recette sont listés dans docs/RELEASE_CHECKLIST.md.

## Phase 15.4 — recette terrain Homework

Le test automatisé mobile Homework (81 assertions) demeure PASS. Les écrans/synthèses/détails n’ont pas été joués sur Android ou iOS; aucune API de recette authentifiée ni données fictives ne sont disponibles. Tous les scénarios terrain restent BLOCKED. Les écritures restent non activées en production (`EXPO_PUBLIC_HOMEWORK_PROGRESS_ENABLED=false`) et n’ont pas été testées. `MOBILE_ACCEPTANCE_TEST_MATRIX.md` donne les étapes manquantes.
