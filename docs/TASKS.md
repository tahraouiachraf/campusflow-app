# CampusFlow — suivi des tâches

> Point de reprise : 2026-12-07. Projet React Native : `C:\NDev\Projets\reactnative\manahij-app` (Expo SDK 54, React Native 0.81.5). Le worktree Git `develop` contient des changements staged et unstaged déjà présents; ils sont préservés, aucun reset effectué. Cette reprise ajoute les rapports audit/release et la carte profil partagée; les autres modifications locales staged/unstaged sont préservées.

## Légende

- ✅ Terminé et testé
- 🔄 En cours
- ⏳ À réaliser
- 🧪 En cours de test
- ❌ Bloqué (raison détaillée)
- ⚠️ À corriger

## Checklist de réalisation

### Checklist visuelle

- [ ] 🔄 CF-001 — Inventaire architecture, écrans et configurations iOS/Android (P0)
- [x] CF-002 — Checklist permanente et journal de reprise (P0)
- [ ] 🧪 CF-003 — Examiner les modifications locales Git sans les écraser (P0)
- [ ] 🧪 CF-004 — Auditer et harmoniser le design de tous les écrans (P1)
- [ ] 🧪 CF-005 — Erreur de connexion au-dessus de l’identifiant, localisée FR/EN (P1)
- [ ] ❌ CF-006 — Vérifier CGU, confidentialité, assistance et contact (P0, URLs/coordonnées manquantes)
- [ ] ❌ CF-007 — Auditer suppression de compte et rétention (P0, API et décision métier requises)
- [ ] CF-008 — Déclarations de confidentialité Apple/Google (P0)
- [ ] CF-009 — Sécurité auth, jetons, logs et isolation API (P0)
- [ ] 🧪 CF-010 — Localisation et normalisation des erreurs API (P1)
- [ ] ⚠️ CF-011 — Revoir la demande de permission notifications (P1)
- [x] CF-012 — Permissions Android, HTTPS et sauvegarde SecureStore (P0)
- [ ] CF-013 — Responsive, accessibilité et réduction des animations (P1)
- [ ] CF-014 — Performances, pagination et skeletons (P1)
- [ ] ⚠️ CF-015 — Tests unitaires et intégration (P1)
- [ ] CF-016 — Tests E2E et non-régression FR/EN, clair/sombre, profils (P1)
- [ ] ⚠️ CF-017 — Versions Expo/EAS et exigences de build stores (P0)
- [ ] 🧪 CF-018 — Identité, versions et signature de build Android/iOS (P0)
- [ ] CF-019 — Vérifier le parcours financier mobile (P1)
- [ ] CF-020 — Builds de préproduction et essais appareils (P0)
- [ ] CF-021 — Fiches App Store / Google Play et éléments de revue (P0)
- [ ] CF-022 — Audit backend Laravel et API (P0)
- [ ] 🔄 CF-023 — Finaliser l'audit et le rapport après les tests restants (P0)

> `🔄` indique une tâche en cours. `🧪` indique une tâche dont les vérifications sont en cours. Les symboles sont statiques dans Markdown ; la liste reste cochable dans les éditeurs compatibles.
### Détail et suivi des tâches

| ID | Description | Priorité | Statut | Écrans / périmètre | Fichiers modifiés | Tests | Blocages |
|---|---|---:|---|---|---|---|---|
| CF-001 | Inventorier l’architecture, les écrans, composants, dépendances et configurations iOS/Android | P0 | 🧪 En cours de test | Application complète | Aucun | 10 écrans et composants partagés inventoriés; Expo config et scripts examinés | Audit du code et tests d’appareil incomplets |
| CF-002 | Checklist permanente et journal de reprise | P0 | ✅ Terminé et testé | Projet entier | TASKS.md | Créé et relu | Aucun |
| CF-003 | Vérifier et préserver les modifications locales | P0 | 🧪 En cours de test | Projet entier | Aucun | Worktree develop confirmé; changements staged/unstaged conservés | Attribution du diff et revue complète restent à faire |
| CF-004 | Auditer l’homogénéité visuelle de tous les écrans selon Menu, navigation, composants partagés et thèmes clair/sombre | P1 | 🧪 En cours de test | Menu et Profil contrôlés sur Android clair/sombre; autres écrans restent à auditer | src/components/UserProfileCard.tsx, src/screens/MenuScreen.tsx, src/screens/ProfileScreen.tsx, src/i18n.tsx | TypeScript et build Android réussis; comparaison visuelle Menu/Profil réussie sur émulateur en clair et sombre | iOS et les autres écrans restent à vérifier |
| CF-005 | Corriger le message d’erreur de connexion : au-dessus de l’identifiant, traduit selon la langue choisie, style cohérent avec Menu | P1 | 🧪 En cours de test | Authentification | src/screens/AuthenticationScreen.tsx, src/i18n.tsx, src/utils.ts | TypeScript passe ; tests d’affichage FR/EN et erreurs serveur à faire | Aucun blocage connu |
| CF-006 | Vérifier liens CGU, confidentialité, assistance et contact | P0 | ❌ Bloqué | Connexion, menu, paramètres | Aucun | Aucun | URLs publiques et coordonnées réelles non fournies ; ne pas les inventer |
| CF-007 | Auditer suppression de compte, rétention légale et procédures backend | P0 | ❌ Bloqué | Profil, API/backend | Aucun | Aucun | Décision métier et endpoint backend à confirmer ; les dossiers scolaires peuvent nécessiter conservation légale |
| CF-008 | Vérifier déclarations de confidentialité Apple/Google, SDK tiers, données collectées et politique enfants/mineurs | P0 | ⏳ À réaliser | Application et consoles stores | Aucun | Analyse dépendances entamée | Déclarations exactes des services backend et audience cible à documenter |
| CF-009 | Auditer sécurité de l’authentification, stockage des jetons, logs, isolation des rôles et API | P0 | ⏳ À réaliser | Connexion et toutes les API mobiles | Aucun | Analyse statique partielle | Accès backend de développement et politique de données nécessaires aux tests intégrés |
| CF-010 | Localiser et normaliser les erreurs API | P1 | 🧪 En cours de test | Écrans alimentés par API | src/utils.ts, src/MobileApp.tsx, src/i18n.tsx | TypeScript passe ; erreurs génériques localisées | Tests API et UI requis |
| CF-011 | Revoir le moment de demande de permission notifications et son explication à l’utilisateur | P1 | ⚠️ À corriger | Application après authentification | Aucun | Recherche statique : demande après connexion | Valider le flux produit attendu et push serveur |
| CF-012 | Sécuriser permissions Android, HTTP et sauvegarde SecureStore | P0 | ✅ Terminé et testé | Android release | app.json, AndroidManifest.xml, XML SecureStore | TypeScript et Expo config passent ; Gradle processReleaseMainManifest réussit ; manifeste fusionné sans READ/WRITE_STORAGE ni cleartext | Aucun pour ce correctif |
| CF-013 | Auditer les layouts responsive, accessibilité, VoiceOver/TalkBack et réduction des animations | P1 | ⏳ À réaliser | Tous les écrans | Aucun | Certains composants prennent déjà en charge Reduce Motion ; couverture globale à vérifier | Tests appareils requis |
| CF-014 | Auditer performances, pagination, chargements skeleton, mémoire et réseau | P1 | ⏳ À réaliser | Accueil, élèves, messages, finances, rapports | Aucun | À mesurer sur appareils | Appareil Android/iOS et API de test requis |
| CF-015 | Mettre en place/compléter tests unitaires et intégration | P1 | ⚠️ À corriger | Services, composants, navigation | Aucun | Aucun script de tests observé dans `package.json` | Choisir stratégie sans nouvelle dépendance sauf nécessité |
| CF-016 | Tests End-to-End et non-régression FR/EN, clair/sombre, profils autorisés | P1 | ⏳ À réaliser | Tous les parcours | Aucun | À faire | Comptes de test dédiés et appareils requis ; ne pas exposer de secrets |
| CF-017 | Résoudre les problèmes Expo/EAS : version SDK, plugins, build iOS Xcode 26+, build Android API cible | P0 | ⚠️ À corriger | Builds iOS/Android | Aucun | `expo install --check` local seulement, réseau désactivé | SDK54 ancien ; image EAS/Xcode à vérifier ; accès réseau/build nécessaire |
| CF-018 | Vérifier icônes, splash, identité, versions, bundle IDs, signature et métadonnées de build | P0 | 🧪 En cours de test | iOS/Android | Aucun changement de code | APK Release compilé, API 36 vérifiée, signature v2 confirmée | Certificat détecté = Android Debug; aucun build iOS |
| CF-019 | Vérifier le flux financier mobile en lecture seule et l’absence de paiement in-app non conforme | P1 | ⏳ À réaliser | Finances et dossier élève | Aucun | Revue de périmètre partielle : reçus PDF/consultation repérés | Confirmer si paiement mobile est prévu |
| CF-020 | Préparer builds de préproduction signés et vérifier sur appareils iOS/Android | P0 | ⏳ À réaliser | Application complète | Aucun | TypeScript/builds/tests à exécuter | Accès EAS, appareils et comptes développeur requis |
| CF-021 | Préparer les fiches App Store et Google Play, classement d’âge, captures, compte reviewer et formulaire de confidentialité | P0 | ⏳ À réaliser | Consoles stores | RELEASE_CHECKLIST.md | Checklist de soumission créée; données de store non vérifiées | Accès consoles, URLs, textes légaux, captures et compte démo requis |
| CF-022 | Auditer backend Laravel, comptes/rôles, permissions, endpoints mobile et suppression de données | P0 | ⏳ À réaliser | Backend et API v1 | Aucun | Pas réalisé dans cette reprise | Dépôt réel : `C:\xampp\htdocs\manahij-school` hors racines d’écriture ; accès base/backend à vérifier |
| CF-023 | Rapport final exhaustif, limitations, anomalies restantes et checklist de publication | P0 | 🔄 En cours | Projet entier | TASKS.md, AUDIT_REPORT.md, RELEASE_CHECKLIST.md | Rapport initial créé et relu; verdict NO GO/NO GO documenté | Campagne exhaustive et tests réels restent à faire |

## Checklist détaillée — harmonisation Design System

| ID | Screen / composant | Analyse initiale | Incohérences / travail | Light | Dark | Android | iOS | Statut |
|---|---|---|---|---|---|---|---|---|
| DS-01 | Tokens globaux et documentation | Tokens partiels dans theme.ts; styles écran-spécifiques présents | DESIGN_SYSTEM.md créé; migration à poursuivre | Revue code | Revue code | Non visuel | Non vérifié | 🧪 En cours de test |
| DS-02 | Header et AppLayout | BrandHeader/AppLayout existent; chemins à inventorier | Aucune migration globale confirmée | À vérifier | À vérifier | Partiel Menu/Profil | À vérifier | ⏳ À réaliser |
| DS-03 | BottomNavigation | État actif et thème gérés; usages à contrôler | Contrôle taille/alignement à faire partout | À vérifier | À vérifier | Partiel | À vérifier | ⏳ À réaliser |
| DS-04 | UserProfileCard | Deux cartes auparavant différentes | Composant partagé dans Menu et Profil | ✅ | ✅ | ✅ | À vérifier | 🧪 Validation iOS |
| DS-05 | Login / AuthenticationScreen | Design récemment refondu; états d’erreur/focus à valider | Cohérence composants/tokens | À vérifier | À vérifier | Connexion testée | À vérifier | ⏳ À réaliser |
| DS-06 | Onboarding | Écran séparé et responsive à auditer | Harmoniser header, cartes et thèmes | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-07 | Home | Bannière, grille et cours avec styles propres dans theme.ts | Migrer/auditer primitives et états | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-08 | Menu | Référence officielle | Navigation et Apparence documentées | ✅ | ✅ | ✅ | À vérifier | 🧪 Référence Android |
| DS-09 | Profile | Carte utilisateur partagée | Champs, sécurité, erreurs et sections restent à auditer | ✅ carte | ✅ carte | ✅ carte | À vérifier | 🧪 En cours de test |
| DS-10 | Students / Mes enfants | Liste, recherche, pagination, états | Harmoniser ligne, avatar, filtre, vide/erreur | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-11 | School hub | Hub et tuiles de rubriques | Harmoniser cartes et icônes | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-12 | Emploi du temps | Sous-page SchoolScreen | Harmoniser cours, filtres, skeleton/empty | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-13 | Messages et liste | Sous-page SchoolScreen | Harmoniser lignes, badge, pagination/empty/error | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-14 | Détail message / notifications | Aucun écran de détail confirmé par l’inventaire actuel | Confirmer présence dans navigation avant ajout | N/A | N/A | À vérifier | À vérifier | 🔄 Inventaire requis |
| DS-15 | Présences et retards | Sous-page SchoolScreen | Harmoniser lignes, badges statut et filtres | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-16 | Notes et résultats | Sous-page SchoolScreen | Harmoniser cartes, scores et états | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-17 | Transport scolaire | Sous-page conditionnelle selon permission | Vérifier contraste et absence sans permission | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-18 | Finance | Indicateurs et historiques via Shared | Harmoniser surfaces, métriques, listes, erreurs | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-19 | Détail financier étudiant | StudentFinanceScreen, reçu/actions | Harmoniser détails, boutons et états | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-20 | Rapports | Périodes, métriques et historique | Harmoniser contrôles et listes | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-21 | Paramètres | SettingsScreen exporté depuis AuthenticationScreen | Langue/thème/aide/conditions à harmoniser | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-22 | Modales et sélecteurs | Inventaire statique des overlays à finir | Mutualiser seulement les types utilisés | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-23 | Boutons, inputs, selects et badges | Styles locaux possibles | Inventorier états et migrer vers composants communs | À vérifier | À vérifier | À vérifier | À vérifier | ⏳ À réaliser |
| DS-24 | Loading, empty et error states | Skeleton et EmptyState partagés présents | Vérifier chaque état et action retry | À vérifier | À vérifier | Partiel | À vérifier | ⏳ À réaliser |
| DS-25 | AppAvatar, AppCard, sections, divider | AppCard, AppSectionTitle et AppDivider ajoutés à Shared.tsx; Panel les compose | AppAvatar et migration des autres surfaces restent à faire | À vérifier | À vérifier | TypeScript et assembleDebug réussis | À vérifier | 🧪 En cours de test |

## État d’avancement

- Total : 23 tâches.
- Terminées et testées : 2.
- En cours : 1.
- En cours de test : 6.
- Restantes : 9.
- Bloquées : 2.
- À corriger : 3.
- Progression du programme général : 8,7 % terminée ; 6 tâches en test et 1 tâche de rapport restent ouvertes.
- Checklist design détaillée : 25 lignes de suivi; Menu et la carte Profil contrôlés sur Android clair/sombre, autres lignes ouvertes ou en validation.

## Journal de reprise

- Dernière tâche terminée : CF-012, permissions Android, HTTPS et sauvegarde SecureStore vérifiés dans le manifeste release. CF-018 a produit un APK Release, mais sa clé Debug empêche la publication.
- Tâches en cours : CF-001 audit exhaustif ; CF-023 rapport final. Tests ouverts : CF-003, CF-004 (audit global; Menu/Profil validés Android), CF-005, CF-010 et CF-018.
- Modifications effectuées : HTTPS en release, permissions Android inutiles retirées du manifeste principal, règles SecureStore ajoutées, erreurs API génériques localisées et normalisées.
- Tests effectués : `npm run typecheck`, `npx expo config --type public`, `npm ls --depth=0`, Gradle manifeste release, inspection manifeste fusionné, `assembleRelease`, `apksigner` et `aapt` passent; APK Debug-signé confirmé.
- Tests restant : AAB signé production, iOS/Xcode, appareils UI FR/EN clair/sombre, scénarios API/rôles, tests unitaires/intégration/E2E, confidentialité et consoles stores.
- Dernière tâche vérifiée : CF-004 — UserProfileCard partagé entre Menu et Profil; comparaison Android claire/sombre terminée.
- Restructuration AR-02 à AR-10 : documentation rangée; client API, types API, utilitaires, provider/traductions et primitives partagés extraits avec barrels.
- Fichiers créés : README.md, docs/ARCHITECTURE.md, src/config/app.ts, src/config/storageKeys.ts, src/services/http/apiClient.ts, src/shared/types/api.ts, src/shared/utils/*, src/shared/components/FinanceComponents.tsx, src/theme/tokens.ts et src/i18n/translations/*.ts.
- Fichiers déplacés / compatibilité : documents existants sous docs/; TASKS.md racine pointe vers docs/TASKS.md; src/api.ts, src/utils.ts, src/i18n.tsx et src/components/Shared.tsx préservent les chemins historiques.
- TypeScript passe après chaque lot; Expo config validée; export Metro et build Android final après refactor encore à exécuter.
- Modifications de cette tâche : src/components/UserProfileCard.tsx créé; src/screens/MenuScreen.tsx et src/screens/ProfileScreen.tsx réutilisent la carte; l’identifiant est déplacé vers les informations personnelles; ajout traduction FR/EN dans src/i18n.tsx.
- Tests de cette tâche : npm run typecheck réussi; Gradle :app:assembleRelease réussi; application lancée sur émulateur Android et captures Menu/Profil examinées en thème clair et sombre.
- Limites : l’audit visuel des autres écrans et la vérification iOS restent ouverts.
- Prochaine action Design System : harmoniser header/layout/navigation par les composants partagés, puis poursuivre l’audit DS-05 à DS-25 sans déclarer de validation non effectuée.
- Documentation ajoutée : docs/DESIGN_SYSTEM.md; matrice DS-01 à DS-25 conservée sous docs/TASKS.md.









## Restructuration architecture — suivi détaillé

| ID | Lot | État initial | Modifications / contrôles | Statut |
|---|---|---|---|---|
| AR-01 | Audit et préservation Git | Dépôt develop avec changements préexistants staged/unstaged | Statut initial conservé; aucune remise à zéro; fichiers déjà modifiés et non suivis préservés pendant la restructuration | ✅ Terminé et testé |
| AR-02 | Organisation docs et README | Docs éparpillés à la racine, README absent | Rapports déplacés sous docs; README et ARCHITECTURE.md créés; lien TASKS racine conservé | ✅ Terminé et testé |
| AR-03 | Configuration / environnements | Constantes serveur et clés storage dans MobileApp.tsx | URL et clés serveur/session/onboarding/thème/langue centralisées sous src/config; TypeScript et Expo config valident | ✅ Terminé et testé |
| AR-04 | Client HTTP et erreurs | api.ts mélange client, types et formatage | apiRequest/ApiError déplacés dans services/http/apiClient.ts; barrel src/api.ts préserve les imports; TypeScript et bundle Metro valident | ✅ Terminé et testé |
| AR-05 | Services métier API | Appels métier concentrés dans MobileApp.tsx | Adaptateurs authApi, schoolApi et studentFinanceApi créés; MobileApp délègue authentification, établissements, élèves, messages, planning, transport, finances, présence et résultats; routes/payloads conservés; TypeScript et Metro Android validés | ✅ Terminé et testé |
| AR-06 | Types | Types API et domaine à la racine | ApiEnvelope, ApiSchool, ApiStudent déplacés dans shared/types/api.ts; migration des types domaine encore nécessaire | 🔄 En cours de réalisation |
| AR-07 | Utilitaires | utils.ts regroupe dates, erreurs, navigation, formatage | Dates, finance, texte, navigation et erreurs classés dans shared/utils; barrel src/utils.ts préserve les imports; TypeScript validé | ✅ Terminé et testé |
| AR-08 | Thème | theme.ts volumineux, styles partagés et écran mêlés | Tokens couleurs, espacements, typographie et ombres extraits vers src/theme/tokens.ts; styles/helpers historiques restent à découper | 🔄 En cours de réalisation |
| AR-09 | Shared UI | Shared.tsx mélange panneaux, métriques, skeletons et états | Panel, Metric, ActivityRow et composants finance extraits; skeletons/états restent dans le barrel historique | 🔄 En cours de réalisation |
| AR-10 | Internationalisation | Dictionnaire/provider/Text mélangés dans i18n.tsx | Provider déplacé, dictionnaires FR/EN séparés, clé langue centralisée dans config; barrel conservé; TypeScript validé | ✅ Terminé et testé |
| AR-11 | App bootstrap/session | MobileApp.tsx contient providers, session, API, notifications | Entrée déplacée vers src/app/MobileApp.tsx, façade src/MobileApp.tsx conservée; shell de 577 lignes et effets restent à découper | 🔄 En cours de réalisation |
| AR-12 | Navigation | Routes pilotées par état local dans MobileApp | Règle pure getActiveBottomTab extraite vers src/navigation/activeTab.ts et utilisée par le shell; le contrôleur des transitions de routes reste à extraire | 🔄 En cours de réalisation |
| AR-13 | Modules fonctionnels | Screens dans src/screens | Auth, onboarding, home, menu, profile, students, school, finance et reports migrés; façades historiques conservées; typecheck et export Metro Android réussis après déplacement de src/app | ✅ Terminé et testé |
| AR-14 | Alias d’import | Pas de babel.config ni chemins TypeScript configurés | Alias TypeScript @/*, @features/*, @shared/* et @services/* ajoutés; export Metro Android résolu après migration des écrans | ✅ Terminé et testé |
| AR-15 | Tests / qualité | Pas de runner ni lint déclaré | Déterminer couverture minimale sans dépendance inutile | ⏳ À réaliser |
| AR-16 | Builds / non-régression | Expo SDK 54; Android compile; iOS non vérifié ici | TypeScript, Expo config, export Metro Android après extraction des services et git diff --check réussis; Expo Doctor non installé, build natif/iOS et tests visuels post-migration restent à faire | 🧪 En cours de test |


- Dernière tâche achevée : déplacement des écrans par feature avec façades de compatibilité; le typecheck passe.
- Étape en cours : les migrations de base sont validées; poursuivre l’extraction des services métier, de la navigation et du shell.
- Prochaines tâches : extraire le contrôleur des transitions de navigation et découper le shell, puis établir une couverture de tests automatisés.

## Refonte onboarding — suivi

| ID | Description | Priorité | État | Écrans | Fichiers modifiés | Tests / vérifications | Blocages |
|---|---|---|---|---|---|---|---|
| ONB-01 | Refonte responsive Light/Dark, illustrations par étape, swipe, pagination animée, header/footer compacts et réduction des animations | Haute | 🧪 En cours de test | Onboarding (3 étapes) | `src/features/onboarding/screens/OnboardingScreen.tsx`; `components/OnboardingHeader.tsx`, `OnboardingIllustration.tsx`, `OnboardingPagination.tsx`, `OnboardingFooter.tsx`; `data/onboarding.data.ts`; `styles/onboarding.styles.ts`; `src/theme.ts`; `src/i18n/translations/en.ts` | `npm run typecheck` réussi; export Metro Android réussi (986 modules); `git diff --check` réussi | Aucun émulateur Android connecté (`adb devices` vide); iOS/simulateur non disponible. Les interactions et le rendu réel par taille/thème restent à valider sur appareil. |

- Dernière étape réalisée : composants onboarding séparés et reliés; `onDone` est conservé pour Ignorer et Commencer.
- État du code : implémentation terminée, validation technique réussie; validation visuelle et parcours sur appareil en attente.
- Prochaine action : ouvrir l’application sur un émulateur/appareil iOS et Android, parcourir les 3 étapes en FR/EN et clair/sombre, vérifier swipe, Retour, Ignorer, Commencer, Safe Areas et petits/grands écrans, puis corriger tout écart constaté.

## Refonte Messages — suivi détaillé

| ID | Description | Priorité | État | Écrans | Fichiers modifiés | Tests / vérifications | Blocages |
|---|---|---|---|---|---|---|---|
| MSG-01 | Refonte boîte Messages : titre/sous-titre, icône partagée, résumé API, filtres API Tous/Non lus, liste extensible, états chargement/vide/erreur, pull-to-refresh, Light/Dark et FR/EN | Haute | 🧪 En cours de test | Messages, BottomNavigation, Menu, raccourci Home | `src/components/CampusIcon.tsx`; `src/components/EmptyState.tsx`; `src/features/school/components/messages/*`; `src/features/school/screens/MessagesScreen.tsx`; `src/features/school/screens/SchoolScreen.tsx`; `src/features/school/services/schoolApi.ts`; `src/app/MobileApp.tsx`; `src/theme.ts`; `src/shared/utils/navigationLabels.ts`; `src/i18n/translations/en.ts` | `npm run typecheck` réussi; `git diff --check` réussi; export Metro Android réussi (992 modules); `assembleDebug` réussi; émulateur Android 1080×2400 : ouverture via raccourci et BottomNavigation, titre/sous-titre, absence du bouton Retour en accès direct, filtre All/Unread et état vide vérifiés visuellement | Thème sombre et parcours FR non exécutés sur appareil; aucun message réel retourné pour valider une ligne, badge non nul, pagination, expansion, actualisation ou erreur API. Validation iOS non disponible. |

- Dernière étape réalisée : écran Messages dédié relié au shell mobile; filtre Non lus branché au paramètre existant `unread=1`; état vide hors carte; détail inline par expansion sans modifier l’état lu; erreur de refresh conserve la liste. L’écran Android local a été ouvert et inspecté après compilation debug.
- Limites fonctionnelles de l’API existante : `MessageItem` ne contient pas de nom d’expéditeur ni de pièces jointes, et aucune mutation pour marquer un message comme lu n’est disponible. La liste identifie donc l’établissement comme origine et l’ouverture n’altère pas `read_at`.
- Prochaine action : exécuter les scénarios données réelles (ligne, badge, pagination, expansion, actualisation, erreurs) puis valider le thème sombre et le français sur Android/iOS; corriger tout écart avant clôture.

## Refonte Mes enfants — suivi

| ID | Description | Priorité | État | Écrans | Fichiers modifiés | Tests / vérifications | Blocages |
|---|---|---|---|---|---|---|---|
| STU-01 | Refonte de la liste Mes enfants : carte récapitulative, recherche, cartes élèves, états chargement/vide/erreur, actualisation, Light/Dark, FR/EN et icône enfants partagée | Haute | 🧪 En cours de test | Mes enfants, navigation et icône enfants partagée | `src/features/students/screens/StudentsScreen.tsx`; `src/features/students/components/*`; `src/app/MobileApp.tsx`; `src/components/CampusIcon.tsx`; `src/theme.ts`; `src/i18n/translations/en.ts` | `npm run typecheck` réussi; `git diff --check` réussi; export Metro Android réussi (996 modules); `expo run:android --no-bundler` a compilé/installé avec succès; émulateur Android 1080×2400 : rendu clair vérifié sur la liste avec 2 élèves réels locaux et l’onglet Enfants actif | Mode sombre, langue anglaise, états vide/erreur, actualisation/pagination et iOS restent à valider sur appareil. |

- Dernière étape réalisée : liste refondue avec un résumé familial, un compteur de total indépendant du filtre, une recherche serveur conservée, des cartes sans initiales et une icône enfants outline partagée; l’actualisation relance la page 1 sans changer de contrat API.
- Dernière étape réalisée : le build natif a été installé sur l’émulateur et l’écran clair a été vérifié avec la liste réelle de deux élèves. Le lancement initial a nécessité de rétablir la connexion Metro; l’interface s’est ensuite chargée normalement.
- En cours : validation technique terminée; validation des autres états et de l’anglais/sombre sur appareil reste ouverte.
- Prochaine action : vérifier les parcours de recherche, actualisation, pagination et ouverture du dossier, puis thème sombre, anglais, état vide/erreur et iOS lorsque ces environnements sont disponibles.

## Refonte Vie scolaire — suivi détaillé (2026-12-07)

| ID | Description | Priorité | État | Écrans | Fichiers concernés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| SCH-01 | Refonte du hub Vie scolaire, sélection intégrée de l’élève, emploi du temps récurrent, présences filtrées par mois, notes publiées, transport et états chargement/vide/erreur en Light/Dark et FR/EN | Haute | 🧪 Validation partielle | Vie scolaire, emploi du temps, présences, notes, transport, Messages | `src/features/school/screens/SchoolScreen.tsx`, `src/features/school/components/SchoolProfileCard.tsx`, `SchoolServiceCard.tsx`, `school.styles.ts`, `src/app/MobileApp.tsx`, `src/components/CampusIcon.tsx`, `BottomNavigation.tsx`, `src/theme.ts`, `src/i18n/translations/en.ts`, `src/shared/utils/navigationLabels.ts`, `src/features/home/screens/HomeScreen.tsx`, `src/features/menu/screens/MenuScreen.tsx` | `npm run typecheck` réussi; export Expo Android réussi; build/install Android réussi; `git diff --check` exécuté; émulateur 1080×2400 : hub en clair et sombre, sélection entre deux enfants, navigation et état vide des présences contrôlés | Pas de simulateur iOS; les réponses réelles de présence étaient vides; emploi du temps, notes, transport, erreurs réseau, anglais et réduction des animations ne sont pas encore parcourus visuellement sur appareil. Les APIs existantes n’exposent pas de semaines datées, de moyennes/périodes, ni de photos élèves; aucune donnée dérivée fictive n’a été ajoutée. |

- Dernière tâche achevée : navigation Vie scolaire et sélecteur élève intégrés; écrans de détail reliés aux données et endpoints existants sans modifier les contrats API.
- En cours : vérification partielle du rendu Android. Contrôle technique TypeScript et bundle Android réussis.
- Prochaine action : parcourir sur appareil les écrans emploi du temps, notes, transport et Messages en FR/EN, clair/sombre et avec données/non-données; puis vérifier iOS lorsqu’un environnement Apple est disponible.

## Optimisation responsive — suivi au 2026-12-07

| ID | Description | Priorité | État | Périmètre | Fichiers concernés | Vérifications | À poursuivre |
|---|---|---:|---|---|---|---|---|
| RWD-01 | Ajouter les breakpoints et métriques partagés, typographie discrète responsive, icônes adaptatives et layout par largeur; adapter header, BottomNavigation, cartes profil et EmptyState | Haute | 🧪 En cours de vérification | Tous les textes rendus par le composant partagé, header, navigation, layout tablet, états vides, cartes profil | `src/theme/tokens.ts`, `src/i18n/LanguageProvider.tsx`, `src/shared/hooks/useResponsive.ts`, `src/components/AppHeader.tsx`, `BottomNavigation.tsx`, `AppLayout.tsx`, `CampusIcon.tsx`, `UserProfileCard.tsx`, `EmptyState.tsx`, `src/app/MobileApp.tsx` | `npm run typecheck`, export Expo Android et `git diff --check` réussis; rendu Android contrôlé aux résolutions logiques 320×566, 411×914 et 768×1024; hub en Light/Dark; Menu en Dark; taille de texte Android 1.3; navigation vers Enfants puis Vie scolaire vérifiée après correction du scroll partagé | Audit screen par screen; valider les autres vues, FR/EN, iOS et accessibilité complète. |

- Avancement : infrastructure responsive centralisée ajoutée. Les tailles sont réparties en paliers (compact, small, standard, large, tablette), au lieu d’un zoom continu de toute l’interface. Le facteur `fontScale` natif reste actif; la hauteur de ligne est augmentée pour lui laisser de l’espace.
- Écrans déjà couverts par les composants communs : toutes les vues utilisant le wrapper `Text`, le shell partagé `AppLayout`, le header/navigation et les composants profil/EmptyState.
- Non validé : audit exhaustif des valeurs locales restantes, toutes les grilles/formulaires/modales individuellement, FR/EN à chaque format, iPhone SE/iPad physique, VoiceOver/TalkBack et réduction animations.
- Captures Android disponibles dans le dossier temporaire de cette session : `campusflow-responsive-compact.png`, `campusflow-responsive-standard.png`, `campusflow-responsive-tablet-loaded.png`, `campusflow-responsive-font-large.png`, `campusflow-responsive-dark-home.png`, `campusflow-responsive-dark-menu.png`, `campusflow-school-scroll-fixed.png` (capture Vie scolaire après correction du scroll).
- Prochaine action : auditer et corriger les écrans restants pour grilles, formulaires et modales; compléter ensuite la matrice iOS/Android, clair/sombre, FR/EN et accessibilité. RWD-01 reste ouvert.

## Correction navigation et Vie scolaire — suivi au 2026-12-07

| ID | Description | Priorité | État | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| NAV-SCH-01 | Garder cinq onglets et Vie scolaire; masquer Notes mobile et appels API; préserver accès paiement; simplifier le hub Vie scolaire; aperçu d’horaires et calendrier d’assiduité basé sur les données disponibles | Haute | 🧪 En cours de vérification | Accueil, Menu, onboarding, Vie scolaire, emploi du temps, assiduité, paiement, BottomNavigation | `src/config/app.ts`, `src/components/CampusIcon.tsx`, `src/features/home/screens/HomeScreen.tsx`, `src/features/menu/screens/MenuScreen.tsx`, `src/features/onboarding/components/OnboardingIllustration.tsx`, `src/features/onboarding/data/onboarding.data.ts`, `src/features/school/screens/SchoolScreen.tsx`, `src/app/MobileApp.tsx`, `src/i18n/translations/en.ts` | `npm run typecheck`, `npx expo export --platform android` et `git diff --check` réussis; sources confirment cinq onglets, icône GraduationCap, routes Paiements, suppression de l’appel notes et calendrier bâti sur événements reçus | L’émulateur conserve l’ancien bundle et les services `input`/`activity` sont indisponibles; vérifier le rendu et les clics Menu/Accueil → Paiements après redémarrage/réinstallation; vérifier élève unique/multiple, FR/EN, Light/Dark et iOS. |

### Checklist de la correction

- [x] Conserver Vie scolaire comme troisième onglet; aucune entrée Paiements dans BottomNavigation.
- [x] Garder les cinq onglets existants et leur synchronisation active selon la route réellement affichée.
- [x] Utiliser l’icône GraduationCap (`school`) pour Vie scolaire.
- [x] Garder le hub Vie scolaire, son titre, son sous-titre, sa carte élève et les cartes de services.
- [x] Ne pas afficher le bouton Retour sur le hub; le shell le masque, les sous-pages gardent leur retour.
- [x] Retirer Notes des raccourcis Home et Vie scolaire; ajouter le drapeau `MOBILE_FEATURES.grades` pour pouvoir réactiver.
- [x] Bloquer la route Notes lorsqu’elle est masquée sans supprimer son écran ni son modèle.
- [x] Ne plus appeler l’API de notes lorsqu’elle est masquée.
- [x] Ne pas ajouter une seconde carte Messages au hub; l’onglet Messages et le badge restent en place.
- [x] Ajouter Paiements au Menu et conserver le raccourci Home et l’ouverture du dossier financier depuis la liste d’enfants.
- [x] Ouvrir directement la fiche financière quand l’enfant est déjà choisi ou qu’un seul est lié; avec plusieurs enfants sans sélection, demander le choix nécessaire.
- [x] Garder la sélection d’enfant en mémoire lors des changements d’écran et nettoyer les données liées au changement de profil via les scopes existants.
- [x] Montrer les cours récurrents réels disponibles et le dernier événement d’assiduité dans l’aperçu du hub; aucune donnée fictive/semaine inventée.
- [x] Ajouter un calendrier mensuel d’assiduité avec marqueurs seulement sur les événements retournés; jours inconnus laissés neutres.
- [x] Retirer la promesse « Résultats » des textes visibles Home/onboarding et remplacer l’illustration résultats par un accès scolaire disponible.
- [ ] Vérifier visuellement les nouveaux changements sur émulateur/appareil et tester les clics vers Paiements.
- [ ] Parcourir cas zéro/un/multiples élèves et confirmer les états sans mélange de données.
- [ ] Vérifier mode clair/sombre, français/anglais, petits/grands écrans et iOS.
- [ ] Parcourir emploi du temps, assiduité, transport, erreurs, actualisation et permissions sur appareil.
- [ ] Ajouter/exécuter tests fonctionnels de non-régression pour activeTab, sélection enfant, accès paiement et Notes masquées.

- Dernière action réalisée : calendrier mensuel d’assiduité réel, textes onboarding/Home alignés, suppression de l’état Notes et de son appel API dans le shell; `npm run typecheck`, export Android et `git diff --check` réussis.
- Blocage actuel : l’émulateur est passé hors ligne (`emulator-5554 offline`); sa capture montre l’ancien bundle. Les commandes d’entrée Android répondaient que les services `input` et `activity` sont absents.
- Prochaine action : redémarrer/réinstaller l’émulateur quand il est de nouveau en ligne, refaire les captures réelles, puis poursuivre les parcours.

## Fond animé Login — suivi au 2026-12-07

| ID | Description | Priorité | État | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| AUTH-BG-01 | Ajouter un arrière-plan de marque réutilisable, responsive, animé en natif, Light/Dark, respectant la réduction du mouvement et l’état AppState; l’utiliser au Login et discrètement dans l’onboarding | Haute | 🧪 En cours de test | Login, onboarding | `src/components/AnimatedBrandBackground.tsx`, `src/features/auth/screens/AuthenticationScreen.tsx`, `src/features/onboarding/screens/OnboardingScreen.tsx`, `src/theme.ts`, `docs/TASKS.md` | TypeScript, diff et export Android réussis; fond Light inspecté sur l’émulateur | Contraste Dark vérifié dans la palette; capture Dark et réduction mouvement non vérifiées visuellement sur appareil; iOS non disponible. |
| AUTH-LOGIN-02 | Harmoniser le Login Light/Dark selon la maquette fournie, renforcer la hiérarchie et la lisibilité, ajouter copyright FR/EN; laisser les liens légaux en attente selon la décision utilisateur | Haute | 🧪 En cours de test | Login | `src/features/auth/screens/AuthenticationScreen.tsx`, `src/theme.ts`, `src/i18n/translations/en.ts`, `docs/TASKS.md` | `npm run typecheck` réussi; `npx expo export --platform android` réussi; champs, carte et palettes contrôlés dans le code; capture Light antérieure examinée | Dernière capture émulateur après redémarrage est restée blanche (Expo Go n’a pas rechargé le bundle); rendu Dark, clavier petit écran, iOS et réduction mouvement non vérifiés sur appareil. Les liens confidentialité/conditions/aide sont volontairement en attente, sans URL fictive. |

- Dernière action Login : palette mise à jour, Campus/Welcome blanc en Dark, labels à 600, valeurs saisies adaptées, bouton aligné sur le bleu CampusFlow, copyright FR/EN ajouté. Le `Text` partagé conserve les couleurs explicites; `makeThemeStyleSheet` n’est pas utilisé par ces styles Login et n’était pas la cause.
- Checklist Login : [x] arrière-plan Light/Dark et cercles/anneaux/halo animés; [x] logo centré et animé; [x] titres Campus/Welcome et textes Login pilotés par la palette; [x] champs/bouton conservés et adaptés au thème; [x] composant partagé avec onboarding; [x] animations natives responsive avec réduction mouvement et AppState; [x] copyright FR/EN; [x] typecheck/export Android. [ ] capture et parcours Dark; [ ] clavier petit écran; [ ] iOS; [ ] test réduction mouvement sur appareil; [ ] liens confidentialité/conditions/aide (bloqués : aucune URL officielle dans le projet local).
- Dernier contrôle : capture Login Light précédente inspectée; après cette correction, relancer TypeScript/export et refaire la capture. Les liens légaux ne sont pas inventés faute de destination officielle confirmée.

## Profil scolaire dans Home — suivi au 2026-12-07

| ID | Description | Priorité | État | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| HOME-PROFILE-01 | Remplacer la bannière de bienvenue par la carte Profil scolaire partagée; sélectionner l’enfant depuis Home; propager le profil à la Vie scolaire et filtrer les cours avec la classe du profil courant | Haute | 🧪 En cours de test | Accueil, Vie scolaire, emploi du temps, assiduité, notes | `src/components/SchoolProfileCard.tsx`, `src/features/home/screens/HomeScreen.tsx`, `src/features/school/screens/SchoolScreen.tsx`, `src/features/school/components/school.styles.ts`, `src/shared/utils/filterTimetableForStudent.ts`, `src/app/MobileApp.tsx`, `docs/TASKS.md` | `npm run typecheck` réussi; export Android réussi; partage du même setter `selectedStudent` confirmé dans `MobileApp` | Parcours réel de changement d’enfant, parent multi-enfants, élève unique et sous-pages à vérifier sur émulateur; Expo Go est resté blanc après redémarrage. L’endpoint emploi du temps est école-wide; comparer le filtrage local par classe aux données réelles. |

- Dernière action : extraction de la carte en composant partagé; Home réutilise les données et le setter `selectedStudent` déjà portés par `MobileApp`; les pages Vie scolaire, notes et présences continuent d’utiliser cet état global. L’emploi du temps de l’établissement est filtré par la classe du profil courant, sans changement d’API.
- Prochaine action : relancer typecheck/export; tester le changement de profil depuis Home et vérifier que la carte Vie scolaire, les présences, notes et cours reflètent le même enfant.

## Palette du header et StatusBar — suivi au 2026-12-07

| ID | Description | Priorité | État | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| HDR-PAL-01 | Appliquer les dégradés Light/Dark du header sous la StatusBar, adoucir boutons et vagues, harmoniser la carte Profil scolaire | Haute | 🧪 En cours de vérification | Header authentifié, Menu, Accueil, Vie scolaire, StatusBar | `src/theme.ts`, `src/components/AppHeader.tsx`, `src/components/SchoolProfileCard.tsx`, `src/features/menu/screens/MenuScreen.tsx`, `src/app/MobileApp.tsx`, `docs/TASKS.md` | `npm run typecheck`, export Expo Android et `git diff --check` réussis; `edgeToEdgeEnabled` déjà actif dans `app.json` | Rendu visuel Light/Dark et StatusBar à vérifier sur appareil; iOS non testé. L’émulateur est resté blanc après son redémarrage précédent. |

- Palette centralisée : Light `#2563EB → #1E40AF`; Dark `#1E3A5F → #172554`. La carte Profil scolaire réutilise les mêmes couleurs de dégradé et des décorations atténuées.
- Le shell authentifié laisse la zone supérieure au dégradé du header; la StatusBar native devient transparente avec icônes blanches. Les écrans sans header global conservent leur Safe Area supérieure.
- [x] Boutons Notifications/Menu avec fonds translucides et bordures plus discrètes; [x] contraste des palettes et intégration du fond sous StatusBar; [x] TypeScript; [x] export Android; [x] diff check. [ ] Captures Light/Dark sur appareil; [ ] vérification iOS et Dynamic Island.

## Refonte onboarding — suivi au 2026-12-07

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| ONB-01 | Refaire les trois étapes avec illustrations distinctes, palette Light/Dark, transitions Fade+Slide, navigation swipe, footer accessible et contenu FR/EN | Haute | 🧪 En cours de test | Onboarding uniquement | `src/features/onboarding/screens/OnboardingScreen.tsx`, `src/features/onboarding/components/OnboardingHeader.tsx`, `src/features/onboarding/components/OnboardingIllustration.tsx`, `src/features/onboarding/components/OnboardingFooter.tsx`, `src/features/onboarding/styles/onboarding.styles.ts`, `src/features/onboarding/data/onboarding.data.ts`, `src/theme.ts`, `src/i18n/translations/en.ts`, `src/app/MobileApp.tsx`, `assets/onboarding/*.png`, `docs/TASKS.md` | `npm run typecheck` réussi; `npx expo export --platform android` réussi avec les trois assets; revue du code des actions, du swipe et de la réduction du mouvement | Rendu visuel Android/iOS et tests tactiles sur petits/grands appareils à effectuer; l’émulateur précédemment disponible est resté blanc/hors ligne. |

- Réalisé : header compact avec logo et action Passer; trois illustrations 3D locales distinctes; titres/descritions actualisés en FR/EN; palette spécifique claire/sombre; indicateur d’étape, boutons Retour/Suivant/Commencer; transition latérale et swipe; réduction du mouvement; contenu scrollable et footer persistant.
- Intégration StatusBar : la StatusBar reste transparente pour laisser le fond décoratif se prolonger derrière la zone système; l’écran réserve la Safe Area supérieure et inférieure.
- Contrôles passés : TypeScript sans erreur; bundle Android Expo exporté avec succès; aucun changement d’API ou de comportement `onDone`.
- À terminer avant validation visuelle complète : tester les trois étapes et le swipe sur appareil Android, vérifier le contraste Light/Dark et les tailles compactes; vérifier iOS sur appareil/simulateur. Aucun résultat visuel appareil n’est revendiqué dans cette session.
- Dernière tâche terminée : intégration des changements et export Android réussi. Prochaine action : refaire les essais d’interface quand l’émulateur sera opérationnel.

## Ajustement du screen Messages — suivi au 2026-12-07

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| MSG-UI-01 | Aligner le contenu sur la marge responsive du titre, compacter la carte Inbox et le filtre, rapprocher l’état vide en conservant les comportements existants | Haute | 🧪 En cours de vérification | Messages | `src/features/school/screens/MessagesScreen.tsx`, `src/features/school/components/messages/messages.styles.ts`, `MessageSummaryCard.tsx`, `MessageFilters.tsx`, `MessageEmptyState.tsx`, `src/components/EmptyState.tsx`, `src/app/MobileApp.tsx`, `docs/TASKS.md` | TypeScript réussi; inspection des marges responsives et `git diff --check` en cours | Émulateur ouvert mais écran noir; rendu visuel Light/Dark sur appareil et formats compacts/tablette à confirmer lorsque l’application sera affichable. |

- Modifications : carte Inbox 84 dp minimum, padding 12 dp, icône 44×44 dp; filtre 44 dp avec zone tactile accessible et padding interne 3 dp; illustration réduite et état vide placé à 30 dp après le filtre. Le conteneur Messages n’ajoute plus de marge horizontale interne : il reprend la marge responsive du contenu global (16 dp sur téléphone standard), et l’en-tête de page Messages utilise la même marge responsive.
- Modes Light/Dark et traductions FR/EN continuent d’utiliser les composants/thèmes existants. Header global et BottomNavigation inchangés.
- Dernière action : ajustements appliqués; contrôle TypeScript réussi. Prochaine action : terminer `git diff --check` et retester le rendu visuel quand l’émulateur expose l’application.
