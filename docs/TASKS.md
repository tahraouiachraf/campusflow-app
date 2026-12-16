## État courant — 14 décembre 2026

Phases 01–14 et 16.1–16.4 sont réalisées techniquement selon leurs limites documentées. Phase 15 reste ouverte. Android, iOS et production sont NO GO jusqu’à la levée des risques P0/P1 et à la recette appareil/API/store. Contrôles post-dépendances : typecheck, 13 suites, Expo install-check et exports JS réussis; Expo Doctor 17/18; npm audit 25 (3 élevés, 22 modérés, aucun critique). Phases 17–21 non commencées.

---
# CampusFlow — suivi des tâches

> Point de reprise : 2026-12-11 — Phase 13. Projet React Native : `C:\NDev\Projets\reactnative\manahij-app` (Expo SDK 54, React Native 0.81.5). Les changements staged et unstaged préexistants sont conservés. Phases 01–12 implémentées; contrôles terrain/API/production encore ouverts dans leurs lignes respectives. Phase 13 en clôture technique; P0 backend et signature restent ouverts.

## Légende

- ✅ Terminé et testé
- 🔄 En cours
- ⏳ À réaliser
- 🧪 En cours de test
- ❌ Bloqué (raison détaillée)
- ⚠️ À corriger

## Checklist de réalisation

### Phase en cours

- ✅ PERF-13-01 — Mesures d’export et d’assets documentées; métriques appareil explicitement non mesurées.
- ✅ API-13-01 — Annulation des GET détenus par les effets, timeout et erreurs réseau centralisés.
- ✅ API-13-02 — Réponses tardives bloquées par AbortSignal et scopes existants; 11 tests API ciblés.
- ✅ SEC-13-01 — Inventaire storage/logs/HTTPS et protocole backend documentés.
- ⚠️ SEC-13-02 — npm audit : 1 critique, 3 élevés, 22 modérés; correctif à planifier dans des versions compatibles SDK.
- ❌ SEC-13-03 — Isolation backend non vérifiée; accès à une API de test requis (P0).
- ❌ SEC-13-04 — Signature release locale debug; signature EAS/AAB réelle à confirmer (P0).
- ✅ DOC-13-01 — Rapports Phase 13 synchronisés et vérifiés.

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
| AR-12 | Navigation | Routes pilotées par état local dans MobileApp | L’onglet actif est dérivé des métadonnées de route dans routes.ts; l’ancien helper non consommé a été retiré le 14 décembre; le contrôleur des transitions reste séparé | 🔄 En cours de réalisation |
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
| MSG-01 | Refonte boîte Messages : titre/sous-titre, icône partagée, résumé API, filtres API Tous/Non lus, liste extensible, états chargement/vide/erreur, pull-to-refresh, Light/Dark et FR/EN | Haute | 🧪 En cours de test | Messages, BottomNavigation, Menu, raccourci Home | `src/components/CampusIcon.tsx`; `src/components/EmptyState.tsx`; `src/features/school/components/messages/*`; `src/features/school/screens/MessagesScreen.tsx`; `src/features/school/screens/SchoolScreen.tsx`; `src/features/school/services/schoolApi.ts`; `src/app/MobileApp.tsx`; `src/theme.ts`; `src/navigation/routes.ts`; `src/i18n/translations/en.ts` | `npm run typecheck` réussi; `git diff --check` réussi; export Metro Android réussi (992 modules); `assembleDebug` réussi; émulateur Android 1080×2400 : ouverture via raccourci et BottomNavigation, titre/sous-titre, absence du bouton Retour en accès direct, filtre All/Unread et état vide vérifiés visuellement | Thème sombre et parcours FR non exécutés sur appareil; aucun message réel retourné pour valider une ligne, badge non nul, pagination, expansion, actualisation ou erreur API. Validation iOS non disponible. |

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
| SCH-01 | Refonte du hub Vie scolaire, sélection intégrée de l’élève, emploi du temps récurrent, présences filtrées par mois, notes publiées, transport et états chargement/vide/erreur en Light/Dark et FR/EN | Haute | 🧪 Validation partielle | Vie scolaire, emploi du temps, présences, notes, transport, Messages | `src/features/school/screens/SchoolScreen.tsx`, `src/features/school/components/SchoolProfileCard.tsx`, `SchoolServiceCard.tsx`, `school.styles.ts`, `src/app/MobileApp.tsx`, `src/components/CampusIcon.tsx`, `BottomNavigation.tsx`, `src/theme.ts`, `src/i18n/translations/en.ts`, `src/navigation/routes.ts`, `src/features/home/screens/HomeScreen.tsx`, `src/features/menu/screens/MenuScreen.tsx` | `npm run typecheck` réussi; export Expo Android réussi; build/install Android réussi; `git diff --check` exécuté; émulateur 1080×2400 : hub en clair et sombre, sélection entre deux enfants, navigation et état vide des présences contrôlés | Pas de simulateur iOS; les réponses réelles de présence étaient vides; emploi du temps, notes, transport, erreurs réseau, anglais et réduction des animations ne sont pas encore parcourus visuellement sur appareil. Les APIs existantes n’exposent pas de semaines datées, de moyennes/périodes, ni de photos élèves; aucune donnée dérivée fictive n’a été ajoutée. |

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
- Ajustement StatusBar Login : status bar transparente sur le fond animé, icônes adaptées au thème; les Safe Areas sont prises en compte dans le scroll du formulaire pour garder le logo et les champs sous la zone système sur toutes les hauteurs. `npm run typecheck` et `git diff --check` passent; vérification visuelle sur appareil toujours à faire.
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

## Refonte globale Design System — suivi au 2026-12-07

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| DS-GLOBAL-01 | Moderniser la palette Light/Dark et le Header authentifié personnalisé; ajouter fond SVG à vagues animé, boutons translucides et cohérence du Menu, BottomNavigation et Messages | Haute | 🧪 En cours de vérification | Header, Menu, Accueil, Messages, navigation globale | `src/components/AnimatedHeaderBackground.tsx`, `src/components/AppHeader.tsx`, `src/components/BottomNavigation.tsx`, `src/app/MobileApp.tsx`, `src/features/menu/screens/MenuScreen.tsx`, `src/theme.ts`, `src/theme/tokens.ts`, `src/i18n/translations/en.ts`, `docs/TASKS.md`, `docs/PLAN-ACTION.md` | `npm run typecheck` réussi; `git diff --check` sans erreur (avertissements CRLF seulement); `npx expo export --platform android` réussi. Expo Doctor: 16/18, échec sur `android.usesCleartextTraffic` non accepté par le schéma Expo et configuration native/app.json non synchronisée. | Émulateur indisponible/écran noir; revue visuelle Light/Dark et captures iOS/Android restent à faire. Traiter les deux alertes Expo Doctor dans une tâche de configuration distincte, sans retirer la protection cleartext avant vérification de son besoin. Vérifier le contraste en situation réelle et la réduction du mouvement sur appareil. |

- Réalisé : nouveau Header authentifié avec nom/photo du profil, accueil traduit, établissement/année et actions; fond décoratif animé avec pause AppState et prise en compte de la réduction du mouvement; palettes centralisées et adaptations Dark des icônes, surfaces, navigation et Menu. Le `BrandHeader` du Menu conserve sa présentation existante.
- Ajustement Menu : son bandeau supérieur reprend le fond et l’animation du Header global, mais ne montre désormais que le bouton X à droite; aucun avatar, nom, établissement ni année n’est affiché dans cette zone. La carte de profil du contenu du Menu reste distincte.
- Le titre « Menu » est placé à gauche dans ce même bandeau, en face du bouton X; son doublon dans le contenu défilant a été supprimé. TypeScript et diff check réussis.
- Passe de finition : contraste du titre Menu corrigé selon le thème; StatusBar utilise des icônes claires sur le Header bleu (Light/Dark) et foncées sur le Login clair; gradients remis aux valeurs de référence `#2563EB → #1E40AF` et `#1E3A5F → #172554`; couleurs de l’onglet actif harmonisées; tokens `green`/`softGreen` restaurés en vert métier.
- Contrôles de code : TypeScript et export Android réussis après les changements finaux; diff check propre.
- État non validé : aucun rendu final Android/iOS n’a pu être capturé cette session; Expo Doctor signale deux problèmes de configuration préexistants/à examiner, non causés par une erreur TypeScript.
- Prochaine action : résoudre ou documenter proprement le schéma `usesCleartextTraffic` et la synchronisation des dossiers natifs, puis inspecter les états Light/Dark sur appareil et poursuivre l’audit des autres écrans.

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

## Grille des mensualités — suivi au 2026-12-07

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| FIN-MONTH-01 | Remplacer la liste plate de factures par une grille dynamique de deux colonnes; afficher services/montants/statut/total; ouvrir un BottomSheet avec le détail de facture, prestations, règlements comptabilisés et solde; conserver synthèse et historique séparé | Haute | 🧪 En cours de vérification | Finances élève | `src/features/finance/screens/StudentFinanceScreen.tsx` (la grille historique sans import a été retirée le 14 décembre), `src/theme.ts`, `src/types.ts`, `src/components/CampusIcon.tsx`, `src/i18n/translations/en.ts`, `src/app/MobileApp.tsx`, `docs/TASKS.md` | `npm run typecheck`, export Android (`campusflow-finance-month-grid`) et `git diff --check` réussis | Revue visuelle réelle Light/Dark, FR/EN et petits écrans non réalisée : émulateur précédemment indisponible. L’API mobile ne relie pas un reçu de paiement à une facture précise; le BottomSheet affiche `paid_cents` de la facture et l’historique global détaillé reste séparé. |

- Données : périodes d’année scolaire obtenues depuis les dates du serveur; factures multi-périodes regroupées dans une carte séparée sans duplication des montants; prestations affichées selon les lignes renvoyées par les factures émises. Les périodes sans facture restent visibles avec un état vide, sans montants inventés.
- Réalisé : synthèse financière conservée en haut, historique des paiements conservé dans sa section, carte du mois courant soulignée en bleu, palettes Light/Dark centralisées et nouvelles chaînes anglaises ajoutées.
- Dernière action : traduction anglaise des totaux annuel/de période et des périodes multi-mois ajoutée; typecheck, export Android et contrôle du diff terminés avec succès. Prochaine action : revue visuelle réelle Light/Dark et FR/EN dès que l’émulateur est disponible.

## Login premium — vagues animées et liens configurables (2026-12-07)

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| AUTH-WAVE-01 | Adapter uniquement le Login à une maquette premium Light/Dark : vagues SVG animées haut/bas, campus vectoriel, logo officiel, formulaire conservé, textes légaux toujours visibles et URLs validées depuis la configuration Expo | Haute | 🧪 En cours de vérification | Connexion | `src/components/AnimatedLoginWaveBackground.tsx`, `src/config/legalLinks.ts`, `src/features/auth/components/SchoolCampusIllustration.tsx`, `src/features/auth/screens/AuthenticationScreen.tsx`, `src/theme.ts`, `src/i18n/translations/en.ts`, `docs/TASKS.md`, `docs/PLAN-ACTION.md` | `npm run typecheck`, export Android Expo et `git diff --check` réussis; Expo Doctor : 16/18 | Revue visuelle Light/Dark et clavier sur appareil non faite (ADB absent). Expo Doctor conserve deux anomalies de configuration préexistantes : schéma `android.usesCleartextTraffic` et synchronisation des dossiers natifs avec app.json. Les destinations officielles restent à configurer; les libellés légaux demeurent visibles et non interactifs sans URL valide. |

- Réalisé : fond Login dédié en SVG avec vagues asymétriques hautes et basses, dégradés, fines lignes lumineuses, particules et halo décentré; mouvement natif lent, arrêt en arrière-plan, nettoyage au démontage et respect de Reduce Motion. Le fond partagé de l’onboarding n’a pas été modifié.
- Réalisé : palette Login centralisée Light `#EDF5FF → #F8FAFF → #FFFFFF` et Dark `#03152C → #062447`, bouton `#00B8F5 → #0875FF → #0756E8`, labels/champs et titre Welcome à contraste adapté; logo officiel agrandi et présentation centrée.
- Réalisé : utilitaire `getValidLegalUrl` rejette les liens vides, mal formés, non HTTPS et placeholders; `getConfiguredLegalUrl` lit les extras Expo facultatifs. Les deux textes légaux et leur séparateur restent toujours affichés; chaque texte est cliquable uniquement si son URL est valide. Le copyright reste visible.
- Vérifications finales rejouées après l’ajustement Safe Area : TypeScript, export Android et diff check réussis. Expo Doctor a terminé à 16/18; les deux alertes de configuration existantes sont documentées ci-dessus et ne concernent pas le code Login. La revue appareil reste impossible car ADB est absent.
- Réalisé le 2026-12-08 : composition affinée selon la nouvelle référence; création de `SchoolCampusIllustration.tsx` (illustration vectorielle locale, déclinaisons Light/Dark), dimensions du logo/formulaire adaptées aux petits écrans, illustration réduite/masquée pendant l’ouverture du clavier et animation d’entrée synchronisée avec le formulaire. Réutilisation des vagues existantes, sans modifier les autres écrans ni l’authentification.
- Vérifié le 2026-12-08 : `npm run typecheck`, export Expo Android et `git diff --check` réussis. Aucun aperçu interactif sur iOS/Android n’a été possible (ADB absent); la comparaison visuelle exacte et le parcours clavier restent à faire sur appareils.

## Refonte du planning scolaire — 2026-12-07

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| TIMETABLE-01 | Remplacer le bloc vide par un planning responsive : profil élève sélectionnable, navigation hebdomadaire bornée par l’année, calendrier sur sept jours, résumé, timeline et détail en BottomSheet; garder les données API et distinguer erreur/vide/chargement | Haute | 🧪 En cours de vérification | Vie scolaire / Emploi du temps | `src/features/school/components/TimetableScreen.tsx`, `src/features/school/components/timetable.utils.ts`, `src/features/school/screens/SchoolScreen.tsx`, `src/i18n/translations/en.ts`, `docs/TASKS.md`, `docs/PLAN-ACTION.md` | TypeScript réussi après la mise à jour; `git diff --check` réussi; export Android à relancer | Contrôle visuel Android/iOS impossible : ADB absent. L’API ne fournit pas de statut réel ni de dates d’occurrence; les libellés temporels et créneaux libres sont des déductions locales. |

- Réalisé : sept jours toujours visibles; flèches et bouton Aujourd’hui; dates locales limitées aux dates de l’année scolaire; profil sélectionné et changement direct pour les parents multi-enfants; sélection automatique quand un seul élève est disponible.
- Réalisé : total de cours et durée calculés depuis les créneaux reçus; timeline triée, enseignant/salle affichés uniquement s’ils existent; détail modal réutilisant les valeurs réelles; état vide compact; skeleton conservant la page; message de reprise sur erreur; Light/Dark et traductions anglaises.
- Réalisé le 2026-12-08 : rafraîchissement local de l’heure toutes les 30 secondes; statuts d’affichage « En cours », « Prochain cours », « Terminé » limités à aujourd’hui; animation d’entrée et pulse discret sur le cours en cours, avec prise en compte de Réduire les animations; animation de l’icône de l’état vide; créneaux libres calculés uniquement entre deux cours et durée masquée si l’heure est invalide.
- Limite : « Terminé » et « Créneau libre » sont des estimations selon l’heure locale et les heures renvoyées; aucune donnée de présence, d’annulation, de pause officielle ou de fuseau scolaire n’est disponible côté API.
- Diagnostic API : `GET /schools/{school}/timetable?year=...` est scolarisé sur les classes autorisées et fournit des entrées récurrentes sans dates de validité. Le mobile filtre ces entrées par nom de classe normalisé. Une liste vide signifie qu’aucun créneau n’a été retourné pour cette classe (ou qu’aucun cours n’est publié); l’API ne distingue pas « non publié », vacances et absence de cours. L’écran ne présente donc pas ces situations comme confirmées.
- Les semaines passées/futures affichent le même modèle récurrent de l’année scolaire; une note le précise. Les badges En cours/Prochain cours ne sont utilisés que pour la date d’aujourd’hui selon l’heure locale de l’appareil. L’API ne fournit aucun fuseau horaire d’établissement ni événement de cours daté.
- Dernière action : intégration du nouvel écran; TypeScript et bundle Android passent. Prochaine action : revue visuelle et parcours utilisateur sur appareil quand ADB/émulateur est disponible.

## Sélection globale des élèves — 2026-12-08

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| STUDENT-SELECTION-01 | Centraliser le profil actif dans MobileApp, attendre le chargement de la liste, sélectionner automatiquement le premier profil disponible, masquer les sélecteurs pour zéro/un élève, et synchroniser le changement sur les écrans liés | Haute | 🧪 En cours de vérification | Accueil, Mes enfants, Dossier financier, Vie scolaire, emploi du temps, présences, notes | `src/app/MobileApp.tsx`, `src/components/SchoolProfileCard.tsx`, `src/features/home/screens/HomeScreen.tsx`, `src/features/finance/screens/StudentFinanceScreen.tsx`, `src/features/school/screens/SchoolScreen.tsx`, `src/features/school/components/TimetableScreen.tsx`, `src/i18n/translations/en.ts`, `docs/TASKS.md`, `docs/PLAN-ACTION.md` | `npm run typecheck`, export Android Expo et `git diff --check` réussis | Parcours réel des comptes zéro/un/multi et révocation d’un enfant côté serveur à vérifier sur appareil. ADB/émulateur non disponible dans cette session. |

- Implémenté : état actif scindé par compte connecté, établissement et année scolaire; seule une fiche issue de la liste API courante peut devenir la sélection active. Une liste de l’ancien compte/établissement n’est pas rendue pendant le chargement du nouveau périmètre; listes, sélection et caches liés sont effacés à la déconnexion ou expiration de session.
- Implémenté : à la fin du chargement non filtré, zéro profil efface la sélection; un profil est sélectionné automatiquement; plusieurs profils démarrent sur le premier résultat et gardent la sélection globale pendant la navigation. Le changement relance les chargements financiers, d’assiduité et de résultats existants.
- Implémenté : aucun BottomSheet/chevron de choix pour zéro ou un élève; les pages sans profil montrent chargement, erreur réessayable ou état vide, et les effets finance/assiduité ne lancent pas de requête sans identifiant sélectionné.
- Implémenté : sélection accessible depuis Accueil, Vie scolaire, planning, présences, notes et dossier financier; pagination disponible dans le sélecteur du planning. La liste Mes enfants reste un écran de consultation des dossiers.
- À vérifier : validation manuelle sur comptes sans enfant, enfant unique et fratrie, particulièrement en cas d’enfant retiré des accès entre deux actualisations; contrôle visuel appareil iOS/Android indisponible dans cette session.

## Skeleton Loading global — 2026-12-08

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| LOADING-SKELETON-01 | Centraliser un shimmer accessible et synchronisé; harmoniser les palettes Light/Dark; adapter les placeholders aux pages principales et préserver les données pendant refresh/pagination | Haute | 🧪 En cours de vérification | Accueil, Mes enfants, Finances, Rapports, Messages, Emploi du temps, Vie scolaire, connexion | `src/theme.ts`, `src/components/Shared.tsx`, `src/app/MobileApp.tsx`, `src/components/SchoolProfileCard.tsx`, `src/features/home/screens/HomeScreen.tsx`, `src/features/students/screens/StudentsScreen.tsx`, `src/features/students/components/StudentsSummaryCard.tsx`, `src/features/finance/screens/StudentFinanceScreen.tsx`, `src/features/school/screens/MessagesScreen.tsx`, `src/features/school/components/TimetableScreen.tsx`, `src/features/school/screens/SchoolScreen.tsx`, `docs/TASKS.md` | `npx tsc --noEmit` réussi; `npx expo export --platform android --no-bytecode` réussi; `git diff --check` réussi (avertissements LF/CRLF); audit statique des états de chargement effectué | Contrôle visuel Light/Dark et comportement Reduce Motion sur appareil iOS/Android à effectuer lorsque l’émulateur est disponible. L’export avec bytecode Hermes n’a pas pu écrire dans son répertoire Temp sandboxé; l’export JS Android sans bytecode a réussi. |

- Réalisé : palettes de skeleton bleu clair et bleu nuit centralisées; provider unique `SkeletonAnimationProvider` avec shimmer 1 600 ms, pause en arrière-plan, arrêt quand aucun Skeleton n’est monté et nettoyage au démontage; Reduce Motion est respecté. Les blocs skeleton réutilisent une seule animation native, sans boucle indépendante par élément.
- Variantes partagées ajoutées/complétées : texte, avatar, icône, carte, liste, bouton, champ, image, badge, métriques, formulaire et fondu de contenu réel. Les vues réelles apparaissent avec une transition douce après chargement.
- Structures initiales enrichies pour Home, élèves, dossier financier et rapports. Listes Messages et élèves utilisent des rangées adaptées; le planning conserve ses contrôles pendant le chargement. Les messages d’erreur ont priorité sur les skeletons; refresh conserve le contenu affiché et pagination réserve le skeleton au bas de la liste.
- Les spinners de connexion et d’envoi de formulaire restent intégrés à leurs boutons d’action; aucun spinner initial de page n’a été détecté hors états explicitement demandés.
- Dernière action : compilation TypeScript, export Android sans bytecode et `git diff --check` réussis après les corrections d’erreur. Prochaine action : revue visuelle des variantes sur Android/iOS dès que l’émulateur sera disponible.

## Nettoyage et restructuration du projet — 2026-12-08

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| CLEANUP-01 | Nettoyage initial imports/wrappers et documentation (historique du 8 décembre) | Haute | ✅ Terminé et testé à l’époque | Tous modules | Voir le rapport historique `docs/CLEANUP_REPORT.md` | Contrôles de l’intervention initiale | Remplacé par l’audit final CLEANUP-02 du 14 décembre; son périmètre et ses mesures actuels sont dans `docs/PROJECT_CLEANUP_REPORT.md`.

- Phase audit : 95 fichiers TS/TSX, 6 724 lignes, 46 dossiers sous `src`, 19 dépendances directes, cinq assets (5 238 905 octets). 29 changements Git déjà indexés avant le nettoyage ont été préservés; aucune remise à zéro utilisée.
- Réalisé : branche `refactor/project-cleanup`; 48 diagnostics `noUnusedLocals/noUnusedParameters` corrigés; dix anciens réexports `src/screens`, l’illustration non référencée `SchoolHeroIllustration.tsx` et l’ancien export `dist` (23 fichiers/8,3 Mo, ignoré et reproductible) retirés après vérification des références; dossier vide `src/screens` retiré.
- Réalisé : inventaire des dépendances, assets, API/services, traductions, feature flags, configs natives et scripts. Aucune dépendance ni aucun asset supprimé. `.gitignore`, README et architecture actualisés.
- Vérifié : `npm run typecheck`, `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`, `npx expo install --check`; recherche de références des anciens écrans sans consommateur.
- Vérifié après nettoyage : exports JavaScript Expo Android/iOS réussis avec `--no-bytecode` (1,011 modules chacun), `git diff --check` sans erreur d’espacement; rapport métrique avant/après finalisé. Ces exports ne sont pas des compilations natives Gradle/Xcode.

## Login minimal premium — 2026-12-08

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Tests réalisés | Points restants |
|---|---|---:|---|---|---|---|---|
| LOGIN-PREMIUM-01 | Reproduire le brief visuel minimal Light/Dark : retirer l’illustration et les cercles, limiter les vagues aux bords, harmoniser le branding et conserver le formulaire et les liens légaux | Haute | ✅ Terminé et vérifié | Authentification | `src/features/auth/screens/AuthenticationScreen.tsx`, `src/components/AnimatedLoginWaveBackground.tsx`, `src/features/auth/components/SchoolCampusIllustration.tsx` (supprimé), `src/theme.ts`, `src/i18n/translations/en.ts`, `docs/screenshots/login-light-android.png`, `docs/screenshots/login-dark-android.png`, `docs/TASKS.md`, `docs/PLAN-ACTION.md` | `npm run typecheck`, TypeScript strict, exports Expo Android/iOS (1010 modules chacun), `git diff --check`, inspection visuelle Light/Dark sur l’émulateur Android | La persistance du choix sombre n’a pas été testée. Le rendu Dark a été vérifié avec une surcharge temporaire locale, retirée ensuite; aucune préférence ni donnée de compte n’a été enregistrée. Pas de compilation native Gradle/Xcode. |

- Réalisé : illustration de bâtiment et son composant supprimés après recherche des références; vagues SVG en couches confinées aux coins, sans cercle derrière le logo; animation lente réagit à Reduce Motion et à l’état actif de l’application.
- Réalisé : palette Login centralisée pour Light/Dark; bouton désactivé bleu atténué; branding, champs et bouton rapprochés de la maquette; texte français mis à jour et traduction anglaise conservée; footer légal et copyright gardés.
- Réalisé : Safe Area, KeyboardAvoidingView et ScrollView conservés; le footer s’ancre au bas de l’espace disponible et le contenu reste défilable sur les écrans courts/clavier.
- Vérifié : typecheck standard et strict, exports Expo Android/iOS (1010 modules chacun), diff check, références de l’ancienne illustration absentes; captures réelles du formulaire vide enregistrées dans `docs/screenshots/` et inspectées en Light/Dark sur l’émulateur Android.
- Limites : l’aperçu Dark a utilisé une surcharge temporaire de la prop, immédiatement restaurée; la préférence enregistrée elle-même, le login, le clavier et une compilation native iOS/Android ne sont pas inclus dans cette vérification visuelle.

## Finitions du Login — 2026-12-08

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| LOGIN-FINISH-01 | Affiner les vagues, les surfaces du formulaire, les champs, le bouton désactivé et le footer Light/Dark en restant fidèle à la maquette | Haute | 🧪 En cours de vérification | Authentification | `src/features/auth/screens/AuthenticationScreen.tsx`, `src/components/AnimatedLoginWaveBackground.tsx`, `src/theme.ts`, `docs/TASKS.md` | `npm run typecheck`, exports Expo Android/iOS avec `--no-bytecode`, `git diff --check` | Captures d’écran après retouche Light/Dark et vérification visuelle Android/iOS |

- Réalisé : palette claire recentrée sur le blanc; dégradé désactivé du bouton rendu plus visible; carte et ombre allégées; inputs à 54 dp et rayon 14 dp; hauteur des liens légaux réduite avec copyright espacé de 12 dp.
- Réalisé : vagues supérieures et inférieures redessinées en courbes Bézier superposées; gradients préservés; contours nettement atténués; aucun cercle de logo ni illustration basse ajoutés.
- Vérifié : `npm run typecheck` réussi; exports JS Expo Android et iOS réussis (1 010 modules chacun); `git diff --check` sans erreur de whitespace (avertissements de conversion LF/CRLF uniquement).
- En cours : l’émulateur s’est retrouvé minimisé et le contrôle UI n’a pas pu le réactiver; captures d’écran après retouche et comparaison visuelle Android/iOS restent à faire. Aucun changement de logique d’authentification.
## Espacement du footer Login — 2026-12-08

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| LOGIN-FOOTER-GAP-01 | Placer les liens légaux dans le flux immédiatement après le formulaire, avec un espacement compact et responsive; rapprocher le copyright | Haute | ✅ Terminé et vérifié | Authentification | `src/features/auth/screens/AuthenticationScreen.tsx`, `docs/TASKS.md` | `npm run typecheck` réussi; revue du code du flux et des styles | Capture visuelle facultative lorsque l’émulateur sera réactivé |

- Réalisé : suppression de la croissance et du centrage vertical du conteneur principal; le footer n’est plus poussé au bas de l’écran et suit directement le contenu dans le ScrollView.
- Réalisé : marge responsive de 8 dp sur les écrans courts et 12 dp sur les autres; avec la zone tactile des liens, le texte commence environ 24 à 28 dp après la carte. Copyright placé à 10 dp sous les liens.
- Les vagues, le formulaire, les couleurs, le logo et la logique d’authentification restent inchangés.

## Refonte Payment Record et suivi mensuel — 2026-12-08

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| PAY-MONTHLY-01 | Remplacer la liste visible des factures et actions PDF par un suivi mensuel dynamique, garder le résumé/statut et l’historique séparés avec filtres et détails par mois | Haute | ✅ Terminé et testé | Dossier financier élève, historique des paiements | `src/features/finance/screens/StudentFinanceScreen.tsx`, `src/features/finance/monthlyPayments.ts`, `src/components/Shared.tsx`, `src/app/MobileApp.tsx`, `src/types.ts`, `src/theme.ts`, `src/i18n/translations/en.ts`, `src/services/receiptPdf.ts` (supprimé), `docs/TASKS.md`, `docs/PLAN-ACTION.md`, `docs/ARCHITECTURE.md` | `npm run typecheck` réussi; test des 4 statuts et filtres réussi; export Expo Android réussi | Les règlements restent dans l’historique général, car l’API ne fournit pas leur période/facture. Contrôle visuel sur émulateur non réalisé. Les dépendances `expo-print`/`expo-sharing` sont encore listées, leur retrait a échoué avec `EPERM` sur `package.json`; plus aucun service ou appel PDF dans le code |

- Source de vérité confirmée : la facture renvoie `periods`, `issued_on`, `due_on`, items et montants payés/restants affectés par le backend. Les paiements de l’historique ne renvoient pas l’identifiant de facture ni la période associée.
- Décision de données : regrouper uniquement par période de facture; ne jamais utiliser la date du règlement pour inférer le mois. Les paiements dont l’affectation n’est pas exposée restent dans l’historique général, sans apparaître artificiellement dans un détail mensuel.
- Réalisé : résumé facturé/réglé/solde, état et progression globaux; carte élève avec année et sélection multi-enfants; onglets Mensualités/Historique; filtres mensuels, grille 2 colonnes, détail en BottomSheet et historique trié du plus récent au plus ancien.
- Réalisé : regroupement uniquement par période de facture `YYYY-MM`. Les factures annuelles, à périodes multiples, hors année scolaire ou sans période restent visibles dans des groupes explicites; aucun paiement n’est rapproché par sa seule date.
- Réalisé : suppression des actions d’export PDF et du générateur de reçus de l’application. Le retrait des dépendances npm a échoué avec `EPERM` à l’écriture de `package.json`; ces dépendances ne sont plus utilisées par le code.
- Vérifié : compilation TypeScript, scénarios payée/partielle/impayée/à venir, filtres et regroupements annuels/multi-périodes, export Expo Android. L’émulateur n’était pas disponible pour une revue visuelle dans cette session.
## Refonte Timetable — 2026-12-08

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Points restants |
|---|---|---:|---|---|---|---|---|
| TIMETABLE-UI-01 | Refaire l’écran planning avec calendrier hebdomadaire daté, résumé du jour, timeline et états adaptés sans modifier l’API | Haute | 🧪 En cours de vérification | Vie scolaire / Emploi du temps | `src/features/school/components/TimetableScreen.tsx`, `src/features/school/screens/SchoolScreen.tsx`, `src/features/school/components/school.styles.ts`, `src/shared/utils/filterTimetableForStudent.ts`, `src/theme.ts`, `src/i18n/translations/en.ts`, `docs/TASKS.md`, `docs/PLAN-ACTION.md` | `npm run typecheck` et exports Expo Android/iOS réussis | `git diff --check` impossible ici (checkout non reconnu comme worktree); captures Light/Dark et interactions sur appareil restent à faire (`adb` absent); Expo Doctor non installé. |

- Réalisé : titre redondant supprimé; profil scolaire partagé; semaine lundi-dimanche, navigation contrainte aux dates de l’année scolaire, sélection du jour, résumé, durée totale et timeline triée avec matière, enseignant, salle et statut temporel si applicable.
- Réalisé : squelette conforme à la structure, état vide compact, dates hors année désactivées et filtre de classe normalisé (accents, espaces, ponctuation), sans changement de contrat API.
- Limite source : le serveur ne donne que des cours hebdomadaires récurrents, sans date de publication, date de validité ni fuseau d’établissement. Les dates affichées sont un calendrier; les cours proviennent du jour récurrent. Aucun statut « planning non publié » n’est inventé.
- Dernière action : `npm run typecheck` et exports Expo Android/iOS réussis. Prochaine action : revue visuelle et parcours sur appareil dès qu’un émulateur/appareil est accessible; `adb` absent.


## Correction de l’espace élève — 2026-12-09

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Point restant |
|---|---|---|---|---|---|---|---|
| STU-02 | Empêcher l’accès à « Mes enfants » depuis un compte élève et remplacer les initiales de l’avatar du header par l’icône de profil en l’absence de photo | Haute | 🧪 En cours de test | Accueil, Mes enfants, header global | `src/app/MobileApp.tsx`, `src/components/AppHeader.tsx` | `npx tsc --noEmit` exécuté sans erreur visible | Vérification visuelle après rechargement Expo Go non effectuée dans cette session. |



## Espacement des sections élève — 2026-12-09

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Vérifications | Point restant |
|---|---|---:|---|---|---|---|---|
| UI-SPACING-01 | Ajouter une respiration au-dessus de « Accès rapides » et du titre « Vie scolaire » pour les comptes élèves | Basse | 🧪 En cours de vérification | Accueil, Vie scolaire | `src/features/home/screens/HomeScreen.tsx`, `src/features/school/components/school.styles.ts`, `docs/TASKS.md` | TypeScript à exécuter | Capture visuelle sur appareil à confirmer. |

- Réalisé : marge supérieure de 14 dp avant la section Accès rapides et de 12 dp avant l’en-tête Vie scolaire. Les cartes, le contenu et la navigation restent inchangés.


## Suivi — Design System centralisé (10 décembre 2026)

| ID | Description | Priorité | Statut | Screens | Fichiers | Tests / blocages |
|---|---|---:|---|---|---|---|
| DS-26 | Tokens sémantiques Light/Dark, géométrie, animation et responsive centralisés avec compatibilité legacy | P0 | ✅ Terminé et testé | Tous, migration progressive | `src/theme/tokens.ts`, `src/theme.ts` | TypeScript passe; Expo install check passe |
| DS-27 | Primitives UI communes et raccordement des panneaux financiers sans changer le style historique | P1 | ✅ Terminé et testé | Finances; disponibilité globale | `src/shared/components/AppPrimitives.tsx`, `src/shared/components/FinanceComponents.tsx`, `src/components/Shared.tsx` | TypeScript passe; revue visuelle appareils encore à faire |
| DS-28 | Footer Login partagé, année dynamique et lien légal HTTPS conditionnel | P1 | ✅ Terminé et testé | Login | `src/components/AppFooter.tsx`, `src/features/auth/screens/AuthenticationScreen.tsx`, `src/config/app.ts` | TypeScript passe; test visuel FR/EN à faire |
| DS-29 | Section Account Profil, confidentialité conditionnelle et confirmation destructive de déconnexion; footer version dynamique partagé | P1 | ✅ Terminé et testé | Profil | `src/features/profile/screens/ProfileScreen.tsx`, `src/components/AppFooter.tsx`, `src/i18n/translations/en.ts` | TypeScript passe; test visuel/interaction appareil restant |
| DS-30 | Validation globale Expo | P0 | ⚠️ À corriger | Configuration Android/Expo | `app.json` (signalé, non modifié) | Doctor 16/18; champ `android.usesCleartextTraffic` invalide et configuration native/Prebuild mixte |
| DS-31 | Migration de toutes les pages restantes vers les primitives et audit Light/Dark FR/EN Android/iOS | P1 | ⏳ À réaliser | Onboarding, Home, School/subpages, Finance, Reports, Auth | À inventorier par page | Pas de validation visuelle exhaustive disponible; voir Phase 03 pour les migrations centrales faites |

## Phase 01 — audit UX initial (10 décembre 2026)

- [x] **CF-AUD-01** — Inventaire architecture, modules, écrans, navigation, thèmes, langues, API, sécurité et configurations Expo. **P0.** Résultat : documenté dans `docs/UX_AUDIT.md`; audit statique réalisé.
- [x] **CF-AUD-02** — Établir l’état initial TypeScript/Expo. Résultat : TypeScript réussi; dépendances Expo conformes; Expo Doctor 16/18 avec deux problèmes de configuration consignés.
- [x] **CF-AUD-03** — Classer les anomalies et proposer les corrections P0–P3 avec fichiers, impact et priorité. Résultat : UX-01 à UX-17 dans `docs/UX_AUDIT.md`.
- [x] **CF-AUD-04** — Définir les 15 phases indépendantes. Résultat : Phases 01 à 03 réalisées; les suivantes restent planifiées.
- [ ] **CF-AUD-05** — Vérifier les parcours sur appareil et l’API pour parent zéro/un/multiples enfants et compte élève. Statut : non exécuté; nécessite un build/appareil et comptes de test valides.
- [x] **CF-AUD-06** — Validations propriétaire reçues avant les Phases 02 et 03.

**Dernière phase terminée :** Phase 03 — composants UI réutilisables et migrations prioritaires.
**Phase actuellement en cours :** aucune. Les revues visuelles sur appareil des Phases 02 et 03 restent à faire.
**Prochaine étape :** attendre votre validation explicite avant de commencer la Phase 04.

## Phase 02 — Centralisation du Design System (10 décembre 2026)

| ID | Description | Priorité | Statut | Écrans / domaine | Fichiers concernés | Vérifications | Point restant |
|---|---|---:|---|---|---|---|---|
| DS-P2-01 | Étendre la source de vérité Light/Dark avec couleurs sémantiques, accents fonctionnels, typographie, espacements, rayons, dimensions, bordures, gradients, ombres et motion | P1 | ✅ Terminé et vérifié | Tous, migration progressive | `src/theme/tokens.ts`, `src/theme.ts` | TypeScript réussi; ratios contraste texte/surface mesurés | Les aliases et palettes historiques restent en compatibilité |
| DS-P2-02 | Harmoniser les palettes utilisées par Home, Menu, Élèves, Profil, Vie scolaire et identité financière | P1 | ✅ Terminé et vérifié | Accueil, Menu, Élèves, Profil, calendrier de présence, profil financier | `src/features/home/screens/HomeScreen.tsx`, `src/features/menu/screens/MenuScreen.tsx`, `src/features/students/components/*`, `src/features/students/screens/StudentsScreen.tsx`, `src/features/profile/screens/ProfileScreen.tsx`, `src/features/school/screens/SchoolScreen.tsx`, `src/features/finance/screens/StudentFinanceScreen.tsx`, `src/components/SchoolProfileCard.tsx`, `src/theme.ts` | TypeScript; mesure couleur avant/après; couleurs fonctionnelles testées à 3:1 | Revue appareil Light/Dark iOS/Android différée |
| DS-P2-03 | Documenter tokens, règles d’usage, contraste, mesure couleur et checklist UI | P1 | ✅ Terminé | Documentation de contribution | `docs/DESIGN_SYSTEM.md`, `docs/UX_AUDIT.md`, `docs/AUDIT_REPORT.md`, `docs/PLAN-ACTION.md`, `docs/TASKS.md`, `TASKS.md` | Cohérence croisée des statuts; diff whitespace validé | Aucun |
| DS-P2-04 | Vérifier dépendances Expo, doctor et intégrité TypeScript/Git | P1 | ✅ Terminé; anomalies préexistantes documentées | Projet mobile | Aucun changement de config Expo/natif | `npx tsc --noEmit` réussi; `npx expo install --check` conforme à la carte locale hors ligne; `npx expo-doctor` 15/18; `git diff --check` sans erreur | Revue visuelle appareil iOS/Android à effectuer séparément |

### Résultat et état à la reprise

- Fini : fondations de thème, accents de fonctionnalités et migrations ciblées; la palette Light a été légèrement ajustée pour que Présences (3,97:1) et Finances (3,61:1) satisfassent le seuil 3:1 des icônes sur fond pastel.
- Avant/après, même commande `rg -n '#[0-9A-Fa-f]{3,8}\b|rgba\(' src/components src/features -g '*.ts' -g '*.tsx` : **138 lignes/208 occurrences → 30 lignes/44 occurrences**.
- Pas de changement aux API, calculs, règles métier, rôles, permissions, routes ou configuration native.
- Dernière tâche finie : DS-P2-04. Tâche en cours : aucune. Tests à relancer si le code change : TypeScript, `expo install --check`, `expo-doctor`, `git diff --check`.
- Prochaine tâche : attendre la validation utilisateur; la Phase 03 ne commence pas dans ce lot.

## Phase 03 — composants UI réutilisables (10 décembre 2026)

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés/créés | Tests / blocages |
|---|---|---:|---|---|---|---|
| UI-P3-01 | Étendre AppPrimitives avec typographie sémantique, bouton, champ, password, carte, ligne, icône, avatar, badge, recherche, tabs, chips et section; utiliser les tokens Phase 02 | P1 | ✅ Terminé | Commun | `src/shared/components/AppPrimitives.tsx`, `src/shared/components/index.ts`, `src/theme.ts` | Types partagés compilent; aucun package ajouté |
| UI-P3-02 | Migrer les structures communes des écrans prioritaires sans toucher aux règles métier | P1 | ✅ Terminé | Profil, Menu, Élèves, Messages, Finance, Reports | `src/features/profile/screens/ProfileScreen.tsx`, `src/features/menu/screens/MenuScreen.tsx`, `src/features/students/components/StudentSearchBar.tsx`, `StudentCard.tsx`, `src/features/school/components/messages/MessageFilters.tsx`, `messages.styles.ts`, `src/shared/components/FinanceComponents.tsx`, `src/components/UserProfileCard.tsx` | TypeScript et exports Android/iOS réussis; parcours visuel appareil restant |
| UI-P3-03 | Documenter les responsabilités, props, variantes, tailles, tokens, consommateurs et règles d’accessibilité des composants | P1 | ✅ Terminé | Design System global | `docs/DESIGN_SYSTEM.md`, `docs/UX_AUDIT.md`, `docs/AUDIT_REPORT.md`, `docs/PLAN-ACTION.md`, `docs/TASKS.md`, `TASKS.md` | Checklists mises à jour; diff whitespace vérifié |
| UI-P3-04 | Contrôler les dépendances, Doctor, TypeScript, diff et bundles natifs-JS exportables | P1 | ✅ Tests techniques terminés; deux anomalies Doctor préexistantes documentées | Android/iOS export JS | Aucun fichier de configuration Expo/natif modifié | `npx tsc --noEmit`; `npx expo install --check`; `npx expo-doctor` 16/18; `npx expo export --platform android` et `ios`; `git diff --check` |
| UI-P3-05 | Vérifier les composants sur appareil en Light/Dark et FR/EN, petits/grands écrans | P2 | ⏳ À réaliser | Menu, Profil, Élèves, Messages, Finance | Aucun | ADB/appareil non disponible dans cette session; aucune validation visuelle revendiquée |

### Résultat et état de reprise Phase 03

- Primitives transversales exportées : `AppPrimitives` 10 → 15; cinq nouveaux composants, un barrel public ajouté, aucun paquet installé.
- Migrations concrètes : password form et bouton Profil, lignes/badge Menu, recherche et avatar Élèves, avatar utilisateur, filtres Messages; tonalités financières suivent le thème.
- Mesure couleur identique Phase 02 : **30 lignes / 44 occurrences**, inchangée.
- Exports JavaScript Android et iOS réussis avec 1009 modules chacun dans `.expo/phase03-export-android` et `.expo/phase03-export-ios`; le `dist/` existant a été préservé.
- Aucun fichier supprimé et aucune API, permission, rôle, route, logique métier, config native ou signature changée.
- Dernière tâche terminée : UI-P3-04. Travail en cours : aucun. Prochaine étape : revue visuelle lorsque l’appareil/émulateur est disponible; attendre votre accord avant la Phase 04.

## Phase 04 — Profils intelligents et expérience adaptée (10 décembre 2026)

| ID | Description | Priorité | Statut | Écrans concernés | Fichiers modifiés | Vérifications | Points bloquants / restants |
|---|---|---:|---|---|---|---|---|
| PROFILE-04-01 | Identifier explicitement les profils mobiles parent/élève et restreindre les rôles mixtes/inconnus | P0 | ✅ Implémenté, vérification statique passée | Navigation, Menu, Accueil, Vie scolaire | `src/shared/utils/accountRoles.ts`, `src/app/MobileApp.tsx`, `src/features/menu/screens/MenuScreen.tsx` | Tests isolés de rôles, TypeScript | Vérifier les rôles effectifs retournés par l’API pour chaque établissement |
| PROFILE-04-02 | Auto-sélectionner un seul dossier; ne jamais choisir arbitrairement en cas de plusieurs inscriptions | P1 | ✅ Implémenté, test de fonction passé | Accueil, Planning, Présences, Paiements | `src/shared/utils/accountRoles.ts`, `src/app/MobileApp.tsx`, `src/components/SchoolProfileCard.tsx`, `src/features/school/screens/SchoolScreen.tsx` | 10 assertions rôle/sélection; TypeScript | Essai réel du changement d’enfant et de la persistance pendant navigation à faire sur appareil |
| PROFILE-04-03 | Afficher le dossier propre à l’élève, masquer « Mes enfants » hors compte parent | P1 | ✅ Implémenté, vérification statique passée | Accueil, Menu, BottomNavigation, Header | `src/features/home/screens/HomeScreen.tsx`, `src/features/menu/screens/MenuScreen.tsx`, `src/components/AppHeader.tsx`, `src/app/MobileApp.tsx` | TypeScript | Capture Light/Dark Expo Go à refaire |
| PROFILE-04-04 | Distinguer absence, ambiguïté, année manquante et erreur réseau; proposer retry/assistance configurée | P1 | ✅ Implémenté, vérification statique passée | Accueil, Mes enfants, Vie scolaire, Planning, Paiements | `src/components/SchoolProfileState.tsx`, `src/features/students/screens/StudentsScreen.tsx`, `src/features/school/components/TimetableScreen.tsx`, `src/features/school/screens/SchoolScreen.tsx`, `src/i18n/translations/en.ts` | TypeScript, contenu FR/EN, URL assistance officielle | Tester les erreurs et l’année sans session API réelle |
| PROFILE-04-05 | Isoler les données par utilisateur/établissement/année; éviter les appels sans année/élève et vider à la déconnexion | P0 | ✅ Implémenté, vérification statique passée | Accueil, Messages, Finance, Présences, Notes, Planning, Transport | `src/app/MobileApp.tsx` | Inspection des scopes et gardes d’effets, TypeScript | Tester les réponses tardives après changement de compte/école et déconnexion sur appareil |
| PROFILE-04-06 | Valider zéro/un/plusieurs dossiers et les erreurs sur API et appareils Android/iOS | P1 | ⏳ À vérifier | Application complète | Aucun changement backend | Tests synthétiques du résolveur uniquement; API et appareil non exercés dans cette phase | Captures et essais réels nécessaires avant clôture finale |

### Résultat Phase 04

- Le rôle mobile est dérivé des rôles explicites de l’établissement; les rôles inconnus ou mixtes n’accèdent pas aux routes famille/élève.
- Auto-sélection uniquement d’un dossier unique renvoyé par l’API. Plusieurs dossiers parent demandent un choix explicite; un compte élève avec plusieurs dossiers voit un état de vérification plutôt qu’un profil arbitraire.
- Le compte élève voit « Mon profil scolaire » avec nom, classe, matricule si présent, établissement, année et photo officielle si disponible. La navigation « Mes enfants » est réservée aux parents.
- Les états année absente, vide, ambigu et erreur sont séparés; Réessayer est affiché pour les erreurs, l’assistance seulement si l’URL HTTPS officielle est configurée.
- La sélection est globale et conservée entre les écrans. Les données d’établissement sont liées à l’utilisateur; les requêtes dépendant d’une année ou d’un dossier sont empêchées sans identifiant valide; la déconnexion vide les données utilisateur.
- Aucun endpoint, rôle métier, permission, configuration Expo/native ou donnée n’a été modifié.

**Limite de validation :** les 10 tests sont des assertions isolées sur la fonction pure et ne remplacent pas les scénarios API réels. La vérification visuelle/tactile Android/iOS reste ouverte; Phase 04 n’est pas déclarée entièrement validée avant ces essais.

## Phase 05 — Navigation globale (10 décembre 2026)

| ID | Description | Priorité | Statut | Écrans / périmètre | Fichiers | Tests | Points restants |
|---|---|---:|---|---|---|---|---|
| NAV-05-01 | Source typée des routes, pages, labels et destinations | P1 | ✅ Terminé, vérifié statiquement | Toutes les destinations mobiles | src/navigation/routes.ts | Correspondances routes/onglets | Essai visuel appareil |
| NAV-05-02 | Pile centrale, garde d’accès, Retour header/Android et restauration de scroll | P1 | ✅ Terminé, vérifié statiquement | Menu, accueil, élèves, finances, école, messages, profil | src/navigation/useAppNavigation.ts, src/app/MobileApp.tsx | Assertions profils/permissions; TypeScript | Vérification interactive appareil |
| NAV-05-03 | Onglet actif dérivé de la route; finance neutre | P1 | ✅ Terminé, vérifié statiquement | BottomNavigation et sous-pages | routes.ts, BottomNavigation.tsx | Correspondances destinations | Rendu appareil |
| NAV-05-04 | PageHeader partagé et Menu sans sélection persistante | P2 | ✅ Terminé, vérifié statiquement | Pages secondaires et Menu | PageHeader.tsx, MenuScreen.tsx, MobileApp.tsx | TypeScript | Revue visuelle Light/Dark |
| NAV-05-05 | Validation de phase | P1 | 🧪 En cours de test | Projet complet | src/navigation/verify-navigation.cjs, package.json | npm run typecheck, npx expo install --check, 25 assertions, exports Metro, git diff --check réussis | Expo Doctor 15/18; essai appareil |

Aucune dépendance ou modification API n’a été ajoutée. Les restrictions parent/élève, permission Transport, flag Notes, état des notifications/messages et changements Git staged/unstaged préexistants sont conservés.

## Phase 06 — Authentification et session (10 décembre 2026)

| ID | Description | Priorité | Statut | Screens | Fichiers | Vérifications | Restant |
|---|---|---:|---|---|---|---|---|
| AUTH-06-01 | Primitives Login, validation champ, clavier/autofill sans validation email | P1 | ✅ Code et assertions | Login | `AuthenticationScreen.tsx`, `AppPrimitives.tsx`, `authenticationRules.ts`, `verify-auth.cjs` | TypeScript; 14 assertions | Vérification clavier/autofill/lecteur d’écran |
| AUTH-06-02 | Anti-double-submit, erreurs credentials/réseau/timeout/403/5xx, FR/EN | P0 | ✅ Code et assertions | Login | `MobileApp.tsx`, `authenticationRules.ts`, `en.ts`, `package.json` | 14 assertions; TypeScript | Réponses d’API réelles |
| AUTH-06-03 | Restauration préférences/session, conservation sur réseau/403 et invalidation 401 | P1 | ✅ Vérifié statiquement | Démarrage | `MobileApp.tsx`, `authenticationRules.ts` | TypeScript et tests ciblés | Tests session/offline/SecureStore sur appareil |
| AUTH-06-04 | Déconnexion immédiate, purge et rejet des réponses anciennes | P0 | ✅ Vérifié statiquement | Profil et écrans authentifiés | `MobileApp.tsx` | navigation 25, TypeScript, exports | Retour Android et API retardée terrain |
| AUTH-06-05 | Footer, URL Privacy Policy et version Profil dynamiques préservés | P1 | ✅ Réutilisation vérifiée | Login/Profil | `AppFooter.tsx`, `legalLinks.ts` (existants, non modifiés ce lot) | TypeScript, revue code | Interaction appareil |
| AUTH-06-06 | AUTH-01..27, FR/EN Light/Dark, responsive, accessibilité | P1 | 🧪 En attente terrain | Login, démarrage, Profil | — | Aucun appareil/API de test disponible | Appareil iOS/Android + backend de test |
| AUTH-06-07 | Non-régression, Expo, diff et documents | P1 | 🧪 Contrôles statiques passés | Projet | documents Phase 06 listés dans le rapport | TypeScript; 14 auth; 25 navigation; install check; Doctor 15/18; exports Android/iOS; diff check | Alertes Doctor et terrain ouverts |

Créés : `src/features/auth/authenticationRules.ts`, `src/features/auth/verify-auth.cjs`. Aucun paquet, endpoint, payload, rôle, permission, configuration native ou signature ajouté/modifié; aucun fichier supprimé. Les modifications Git staged/unstaged présentes avant la phase sont conservées; aucun commit/push.

Phase 06 : implémentation technique validée par l’utilisateur; les contrôles terrain de session, SecureStore, clavier, Dark/Light et FR/EN restent ouverts, mais ne bloquent pas les phases suivantes.

## Phase 07 — HomeScreen

- [x] Home adapté aux rôles parent/élève et à la sélection scolaire existante.
- [x] Aperçu d’emploi du temps récurrent, assiduité ventilée, situation financière réelle, messages et badges.
- [x] Chargement indépendant et retry ciblé; données disponibles conservées après erreur.
- [x] TypeScript, `test:home` (22 assertions), `test:auth` (14), `test:navigation` (25), Expo install, exports JS Android/iOS et diff check.
- [ ] Validation visuelle sur appareil et API de démonstration; `adb devices` n’a détecté aucun appareil.


### Contrôles Phase 07

- Expo Doctor : 16/18; alertes `android.usesCleartextTraffic` et propriétés Prebuild non synchronisées laissées intactes, hors périmètre.
- Les exports valident les bundles JavaScript, pas des builds natifs. Aucun endpoint ou paquet ajouté.
- Attendre la validation explicite de la Phase 07 avant d’entamer la Phase 08.


Phase 07 : les erreurs affichent une action de relance propre à chaque bloc (emploi du temps, assiduité, finances, messages). Cela remplace la limitation de rafraîchissement global mentionnée dans la première note UX.

## Correctif Phase 06 — synchronisation globale Light/Dark (2026-12-10)

- [x] Cause : `LoginScreen` n’héritait pas du `darkMode` restauré dans `MobileApp` et imposait `false`; l’onboarding avait aussi un défaut Light local.
- [x] Transmission obligatoire du thème racine au Login et à l’onboarding; StatusBar de démarrage synchronisée.
- [x] Préférence explicite persistée et indépendante de l’authentification; sans préférence, thème système suivi. Déconnexion/changement de compte ne réinitialisent pas le choix.
- [x] Typecheck, `test:auth` (14), `test:navigation` (25), assertions thème (11), diff check réussis.
- [ ] Revue sur appareil/émulateur : ADB non disponible (`adb` non reconnu).
- Fichiers code : `src/app/MobileApp.tsx`, `src/features/auth/screens/AuthenticationScreen.tsx`, `src/features/onboarding/screens/OnboardingScreen.tsx`, `src/app/verify-theme.cjs`.
- Aucun changement métier, API, autorisation, configuration native, commit ou push.

## Phase 08 — Vie scolaire, emploi du temps et assiduité (11 décembre 2026)

| ID | Description | Priorité | Statut | Écrans | Fichiers | Vérifications | Restant |
|---|---|---:|---|---|---|---|---|
| SCHOOL-08-01 | Auditer module scolaire, API, profils, routes et thème | P1 | ✅ Analyse/code vérifiés | Vie scolaire, planning, présence, transport | `SchoolScreen.tsx`, `TimetableScreen.tsx`, `schoolApi.ts`, `MobileApp.tsx`, types/routes/theme | Inspection statique | Aucun changement d’API |
| SCHOOL-08-02 | Réutiliser la carte et sélection du profil scolaire | P1 | ✅ TypeScript | Accueil, planning, assiduité | `SchoolScreen.tsx`, `SchoolProfileCard.tsx` existant | Sélection globale déjà scoppée, TypeScript | Validation par compte parent/élève sur appareil |
| SCHOOL-08-03 | Planning hebdomadaire récurrent et sélection des jours | P1 | ✅ Tests utils et TypeScript | Emploi du temps, Home | `TimetableScreen.tsx`, `timetable.utils.ts` | Tri récurrent et absence de statut daté testés | Revue visuelle/tactile |
| SCHOOL-08-04 | Timeline, heures valides, champs conditionnels et détail BottomSheet | P1 | ✅ TypeScript | Emploi du temps | `TimetableScreen.tsx` | Invalidité durée et heures testées; modal Android onRequestClose | Essai lecteur d’écran/appareil |
| SCHOOL-08-05 | Statistiques, calendrier mensuel et sélection de date | P1 | ✅ TypeScript | Présences/absences | `SchoolScreen.tsx`, `school.styles.ts` | Filtrage et statuts testés | Vérifier UI calendrier sur petit écran |
| SCHOOL-08-06 | Filtres locaux et événements multiples; justifié/non justifié | P1 | ✅ 24 assertions | Historique assiduité | `SchoolScreen.tsx`, `timetable.utils.ts`, `verify-school.cjs` | Tri, filtre, classification, compteurs | Vérifier valeurs réelles API démo |
| SCHOOL-08-07 | Isoler chargement, erreur et retry transport | P1 | ✅ TypeScript/static guard | Transport et reste du module | `MobileApp.tsx`, `SchoolScreen.tsx` | Garde permission, scope, retry dédié testés statiquement | Tester erreurs serveur terrain |
| SCHOOL-08-08 | Maintenir les permissions et notes désactivées | P0 | ✅ Contrôle statique | Routes, services scolaires | `MobileApp.tsx`, `routes.ts`, `config/app.ts` | Assertion `grades:false`; garde `services.manage` | Audit backend distinct inchangé |
| SCHOOL-08-09 | Traductions et cohérence thème | P1 | ✅ TypeScript | Toutes pages du module | `en.ts`, `school.styles.ts` | Clés nouvelles ajoutées; couleurs via `SchoolPalette` | Revue visuelle Light/Dark |
| SCHOOL-08-10 | Tests non-régression et Expo | P1 | ✅ Tests ciblés passés | Projet | `package.json`, `verify-school.cjs` | TypeScript; school 24; auth 14; navigation 25; home 22; install check; diff check | Exports/Doctor en cours |
| SCHOOL-08-11 | Validation visuelle/API Android et iOS | P1 | 🧪 À vérifier sur appareil | Vie scolaire, planning, assiduité, transport | Aucun changement supplémentaire | Pas de test appareil exécuté dans cette phase | Appareil/émulateur et API de démonstration requis |

### Résultat Phase 08

Le planning est explicitement hebdomadaire et récurrent, trié par horaires valides; l’application n’affiche aucune date ou progression de séance déduite de l’horloge locale. Le calendrier d’assiduité permet de sélectionner un jour, filtrer les événements, consulter plusieurs événements d’une date, conserver les jours sans données neutres et compter les absences justifiées/non justifiées à partir des champs fournis. Transport possède maintenant son chargement/erreur/retry indépendant du planning et reste protégé par la permission actuelle. La carte profil partagée est réutilisée et les Notes restent désactivées.

**Limites API conservées :** planning sans dates de séances/annulations/vacances/fuseau; assiduité sans nombre de séances attendues; aucun taux de présence; aucune modification d’absence. Les statuts inconnus restent dans « Tous ». La vérification API authentifiée et l’affichage Android/iOS ne sont pas revendiqués.

**Fichiers code modifiés :** `src/app/MobileApp.tsx`, `src/features/school/components/TimetableScreen.tsx`, `src/features/school/components/timetable.utils.ts`, `src/features/school/components/school.styles.ts`, `src/features/school/screens/SchoolScreen.tsx`, `src/i18n/translations/en.ts`, `src/features/school/verify-school.cjs`, `package.json`. Phase 06 non liée et changements Git antérieurs conservés. Aucun endpoint, dépendance, permission, route, configuration native, rôle ou règle financière modifié. Aucun commit/push/publication.

**Prochaine phase :** ne pas démarrer Phase 09 Finance tant que l’utilisateur n’a pas validé cette Phase 08.

### Contrôles finaux Phase 08 — 11 décembre 2026

- `npm run typecheck` : réussi après les derniers changements.
- `npm run test:school` : 24 assertions réussies; `test:auth` 14, `test:navigation` 25, `test:home` 22 réussis.
- `npx expo install --check` : dépendances à jour.
- `npx expo export --platform android` : réussi, bundle JavaScript 1015 modules, `.expo/phase08-export-android`.
- `npx expo export --platform ios` : réussi, bundle JavaScript 1015 modules, `.expo/phase08-export-ios`.
- `npx expo-doctor` : 16/18. Les deux échecs préexistants sont `android.usesCleartextTraffic` non reconnu par le schéma Expo et les dossiers natifs présents avec propriétés Prebuild non synchronisées. Aucune configuration native changée car explicitement hors périmètre.
- `git diff --check` : aucune whitespace error; Git avertit seulement des conversions LF/CRLF.
- Ces exports valident uniquement les bundles JavaScript, pas des builds natifs. Aucun appareil/API réelle ou capture visuelle n’a été exécuté pour la Phase 08.

## Phase 08.1 — Consolidation Vie scolaire (11 décembre 2026)

| ID | Description | Priorité | Statut | Écrans | Fichiers | Tests | Limites |
|---|---|---:|---|---|---|---|---|
| SCHOOL-081-01 | Conserver les dernières données lors d’un rafraîchissement en erreur et isoler les portées de données | P1 | ✅ vérifié | Planning, assiduité, transport | `MobileApp.tsx`, `SchoolScreen.tsx` | Assertions statiques, TypeScript | À confirmer visuellement avec l’API réelle |
| SCHOOL-081-02 | Dates calendaires strictes, créneaux invalides et chevauchements | P1 | ✅ testé | Planning, calendrier présence | `timetable.utils.ts`, `SchoolScreen.tsx` | 12 scénarios dédiés | Tests unitaires sans données de production |
| SCHOOL-081-03 | Statuts d’assiduité et justification strictement conformes à l’API | P1 | ✅ testé | Assiduité | `timetable.utils.ts`, `SchoolScreen.tsx` | Statuts inconnus et booléens nullables couverts | Validation API terrain ouverte |
| SCHOOL-081-04 | BottomSheet sûr, scrollable, fermé au changement de périmètre et compatible animations réduites | P1 | ✅ TypeScript/statique | Détail emploi du temps | `TimetableScreen.tsx` | Vérifications statiques | Appareil Android/iOS en attente |
| SCHOOL-081-05 | Non-régression et documentation | P1 | 🧪 en vérification | Module Vie scolaire | `verify-school.cjs`, docs et suivi | TypeScript, tests ciblés | Exports finaux à lancer |

Les changements antérieurs du dépôt étaient déjà présents/stagés; les nouveaux correctifs Phase 08.1 sont gardés dans l’arbre de travail et ne sont ni commités ni poussés.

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

- **Statut :** 🧪 Code et vérifications techniques réussis; validation visuelle Light/Dark, FR/EN et données réelles sur appareil à poursuivre avant clôture complète.
- **Tâches :** MSG-10-01 recherche/tri/dates/états de liste; MSG-10-02 compteur officiel partagé et badges; MSG-10-03 permissions/destinations de notifications; MSG-10-04 tests et documentation. Les tâches de code sont terminées et vérifiées; la validation terrain reste ouverte.
- **Modifications :** Messages utilise une recherche accent-insensible des lignes chargées, une indication explicite de pagination, tri par date réelle avec dates invalides après les dates valides, état sans résultat et action charger la suite. Les erreurs de filtre et d’actualisation gardent les données déjà visibles; pagination, filtre et notifications rejettent les réponses hors périmètre utilisateur/établissement/année/profil.
- **Compteur :** `unread_count` serveur demeure la seule source; le même formateur masque 0, affiche 1–99 puis `99+` dans le Header, BottomNavigation et Menu. Le badge n’infère pas un total à partir d’une page partielle.
- **Notifications :** permission demandée uniquement si autorisée à redemander et une fois par utilisateur; le refus n’interrompt pas l’inbox. L’ouverture vérifie la destination Messages et l’appartenance de l’établissement au compte connecté.
- **API non étendue :** lecture paginée `/schools/{schoolId}/messages` et filtre existant `unread=1`; aucun marquage lu, centre de notifications, expéditeur individuel, pièces jointes, réponse ou push distant disponible. Pas de données ou d’actions fictives.
- **Fichiers code :** `src/features/school/screens/MessagesScreen.tsx`, `src/features/school/components/messages/messages.utils.ts`, `MessageListItem.tsx`, `MessageEmptyState.tsx`, `MessageSummaryCard.tsx`, `messages.styles.ts`, `src/features/school/verify-messages.cjs`, `src/shared/utils/formatBadgeCount.ts`, `src/app/MobileApp.tsx`, `src/components/AppHeader.tsx`, `BottomNavigation.tsx`, `src/features/menu/screens/MenuScreen.tsx`, `src/features/home/components/HomeDashboardSections.tsx`, `src/i18n/translations/en.ts`, `package.json`.
- **Résultats :** `npm run typecheck`; `test:messages` 33 assertions; `test:auth` 14; `test:navigation` 25; `test:home` 22; `test:school` réussi (12 scénarios Phase 08.1); `test:finance` 16; `npx expo install --check`; exports JavaScript Expo Android et iOS réussis (1 017 modules par plateforme). `expo-doctor` 15/18; `git diff --check` passé après documentation; seuls des avertissements LF/CRLF sont affichés.
- **Limites :** revue appareil réelle, API authentifiée avec messages non lus et VoiceOver/TalkBack non vérifiés dans ce passage; Expo Doctor garde les anomalies de configuration listées ci-dessus et une vérification catalogue échouée par réponse serveur inattendue.
- **Git :** modifications précédemment indexées et non indexées préservées; aucun commit/push/build natif/publication.

## Phase 11 — Profil et Account (2026-12-11)

- **Statut :** code et contrôles techniques terminés; contrôle visuel sur appareil et API authentifiée restent ouverts.
- **Structure :** PageHeader global `Mon profil`; carte `UserProfileCard` identique à celle du Menu; panneau personnel compact; sécurité et formulaire de changement de mot de passe existants; section Account limitée à Privacy Policy et Log out; footer version dynamique.
- **Données :** compte parent/élève déterminé par `resolveMobileAccountProfile`; rôle affiché depuis cette source. E-mail affiché uniquement s’il est fourni. Téléphone absent du contrat mobile; identifiant et établissement ne sont pas répétés dans le panneau personnel conformément à la consigne existante.
- **Actions :** Privacy Policy utilise `getConfiguredLegalUrl`/`getValidLegalUrl`; URL non valide => ligne non cliquable et sans chevron. Log out garde une confirmation traduite et réutilise `logout` existant.
- **Préférences :** le logout ne supprime que la session et les données de compte; `STORAGE_KEYS.darkMode` et `STORAGE_KEYS.language` restent gérés indépendamment. Vérification dédiée du thème et inspection statique LanguageProvider/logout.
- **Footer :** composant partagé inchangé; version installée `expo-application`, fallback `Constants.expoConfig?.version`, puis nom seul. Couleur/typographie/espacement dérivent du thème commun.
- **Fichiers code :** `src/features/profile/screens/ProfileScreen.tsx`, `src/app/MobileApp.tsx`, `src/i18n/translations/en.ts`, `src/features/profile/verify-profile.cjs`, `package.json`. Aucun nouveau composant ni endpoint.
- **Tests :** Profil 27 assertions; Messages 33; Finance 16; School (12 scénarios Phase 08.1); Home 22; Auth 14; Navigation 25; thème 11; TypeScript et exports JS Android/iOS 1 017 modules réussis. Expo install-check à jour.
- **Diff Git :** `git diff --check` exécuté après documentation sans erreur de whitespace; avertissements de conversion LF/CRLF uniquement.
- **Expo Doctor :** 16/18, deux alertes configuration natives préexistantes; pas de modification native.
- **Limites :** appareil Android non détectable (`adb` absent), simulateur iOS absent; captures, parcours API réelle, TalkBack/VoiceOver et grands textes non vérifiés. Phase 12 non commencée; aucun commit/push/publication.
## Phase 12 — États d’interface, Skeletons et animations (2026-12-11)

| ID | Tâche | Priorité | Statut | Écrans | Fichiers | Tests / blocage |
|---|---|---|---|---|---|---|
| UI-12-01 | Shimmer partagé, cycle application et Reduce Motion | P1 | ✅ Vérifié | Tous | Shared.tsx, hook motion, tokens | 1 600 ms; arrêté si aucun Skeleton, application inactive ou mouvement réduit |
| UI-12-02 | Chargements indépendants et conservation au refresh | P1 | ✅ Régression vérifiée | Home, Students, School, Timetable, Finance, Messages | Screens, MobileApp.tsx | Tests ciblés et TypeScript |
| UI-12-03 | Empty/Error, 403 et retry communs | P1 | ✅ 33 assertions | Écrans concernés | FeedbackStates.tsx, EmptyState.tsx, feedback.ts | Offline non inféré d’une erreur générique |
| UI-12-04 | Traductions, thèmes et mouvement accessible | P1 | ✅ TypeScript/statique | Application | AppPrimitives.tsx, composants animés, en.ts | Hook système partagé |
| UI-12-05 | Régression globale | P1 | 🧪 Appareil ouvert | Application | Scripts et docs | Tests techniques passés; validation visuelle absente |

Détails, résultats et limites dans TASKS.md et PLAN-ACTION.md. Phase 13 ouverte après validation utilisateur; voir la section suivante.
Mise à jour finale : exports JavaScript Expo Android et iOS réussis (1 020 modules chacun). Tous les tests cités dans TASKS.md sont passés, notamment feedback désormais 33 assertions. La revue sur appareil demeure ouverte.

## Phase 13 — Performance, API et sécurité (2026-12-11)

| ID | Description | Priorité | Statut | Fichiers | Contrôle / limite |
|---|---|---:|---|---|---|
| PERF-13-01 | Inventorier startup, architecture, bundles et assets sans inventer des mesures appareil | P1 | ✅ | `docs/PERFORMANCE_REPORT.md` | Export Android 3 137 636 octets; iOS 3 125 132; 1 021 modules; appareil absent |
| PERF-13-02 | Évaluer extraction `MobileApp`, listes, rendu et animations | P2 | ✅ Audit; pas de refactor spéculatif | `docs/PERFORMANCE_REPORT.md` | MobileApp 1 019 lignes; aucune trace de rendu pour prouver un goulot |
| API-13-01 | Timeout, annulation, nettoyage XHR et distinction réseau/timeout/cancel | P1 | ✅ | `src/services/http/apiClient.ts` | 11 assertions API, typecheck |
| API-13-02 | Propager AbortSignal aux requêtes lecture à scope unique | P1 | ✅ | `src/features/school/services/schoolApi.ts`, `src/app/MobileApp.tsx` | School/messages/auth tests et exports réussis; écritures/actions indépendantes laissées intactes |
| API-13-03 | Déduplication, cache métier et retries | P1 | ✅ Décision négative documentée | `docs/PERFORMANCE_REPORT.md` | Aucun cache/dédoublonnage global ou retry automatique : pas de bénéfice mesuré, risque de contexte sensible |
| SEC-13-01 | Stockage SecureStore/AsyncStorage, rétention, logs et transport | P1 | ✅ Audit statique | `docs/SECURITY_AUDIT.md`, `src/features/auth/serverUrlRules.ts` | Aucun mot de passe persistant ni log secret trouvé; garde HTTPS à la restauration; 8 tests URL |
| SEC-13-02 | Isolation backend école/élève et autorisations | P0 | ❌ À vérifier | `docs/SECURITY_AUDIT.md` | Protocole fourni; backend/comptes de test non accessibles dans ce dépôt |
| SEC-13-03 | Dépendances et configuration release | P0/P1 | ⚠️ Audit documenté; risques à traiter | `docs/SECURITY_AUDIT.md` | npm audit 1 critique/3 élevés/22 modérés; `release` Gradle local utilise debug signing; vérifier AAB EAS/Play |
| DOC-13-01 | Rapports et synthèses Phase 13 | P1 | ✅ Vérifié | `TASKS.md`, `docs/{TASKS,PLAN-ACTION,ARCHITECTURE,DESIGN_SYSTEM,UX_AUDIT,AUDIT_REPORT,PERFORMANCE_REPORT,SECURITY_AUDIT}.md` | Synthèses synchronisées; tests, exports et diff checks réussis |

**Décisions :** API v1, endpoints, payloads, règles métier, permissions, rôles et UI inchangés. Aucun test de production, build natif, changement de signature, dépendance, commit ou push. Cache/memoization non ajoutés faute de mesures. `npx expo-doctor` conserve ses deux anomalies de configuration préexistantes.


## Phase 16.3 — Exercices et devoirs mobile (13 décembre 2026)

- ✅ Service, modèles, liste, détail, skeletons et raccord Vie scolaire réalisés; typecheck passe.
- ✅ Test homework (59 assertions), toutes les suites existantes, typecheck, expo install check, exports JS Android/iOS et contrôles git diff passés. Expo Doctor est à 16/18 avec deux alertes de configuration documentées.
- ✅ Feature flag homework indépendant; production et écritures désactivées; grades inchangé.
- ⏳ Recette authentifiée et contrôles Android/iOS non exécutés.
- 🧪 Phase 16.4 : section Accueil et synthèse partagée réalisées; typecheck, tests, exports JS et diff checks validés. Appareil/API recette non testés; production désactivée.
- Limitation : catalogue complet de matières absent; les options chargées sont indiquées comme partielles.


## Phase 16.4 — Intégration Homework Home et validation (13 décembre 2026)

- ✅ Section Home et résumé serveur au maximum de deux échéances.
- ✅ Synthèse centralisée et partagée; résultats filtrés par session et inscription.
- ✅ Origine de navigation et actualisation après progression préservées.
- ✅ Typecheck, 13 suites, Expo install, exports JS Android/iOS, diff checks.
- ⚠️ Expo Doctor 16/18 : deux problèmes de configuration déjà présents.
- ⏳ Recette authentifiée et appareils Android/iOS non disponibles.
- ⏳ Production désactivée; validation utilisateur et critères P0/Phase 15 à lever.

## Consolidation globale — 14 décembre 2026

- ✅ TypeScript et 13 suites automatisées passés avant mise à jour npm; post-mise-à-jour à confirmer.
- ✅ Nettoyage : retrait de expo-print / expo-sharing non référencés; suppression du champ Expo android.usesCleartextTraffic invalide, manifeste Android principal conservant `false`.
- ⚠️ npm audit compatible non-force : 25 vulnérabilités (0 critique, 3 élevées, 22 modérées); migration majeure écartée.
- ⚠️ Expo Doctor 17/18; propriétés natives encore non synchronisées avec les dossiers Android/iOS existants. Aucun prebuild lancé.
- ❌ P0 recette backend d’isolation école/élève et certificat AAB de production non prouvés.
- ⏳ Phase 15 non clôturée; validations appareil/API authentifiée, confidentialité/store et signature restent à faire.
- ✅ Rapports ajoutés : `docs/FINAL_PROJECT_STATUS.md`, `docs/PRODUCTION_READINESS_REPORT.md`, `docs/RECETTE_FONCTIONNELLE.md`, `docs/ACCESSIBILITY_REPORT.md`, `docs/RESPONSIVE_TEST_MATRIX.md`.
- ⏳ Phases 17–21 non commencées. Aucun commit/push/build cloud/publication.

## Phase 15.1 — clôture de code, validation native suspendue

La config locale `release` est désormais dédiée et ne retombe pas sur la clé debug. Les profils EAS et versions distantes ont été lus en lecture seule. Les contrôles TypeScript, 13 suites, expo install-check et exports JS passent. Expo Doctor 17/18, unique alerte: propriétés partagées de app.json non synchronisées dans le projet Android natif (iOS CNG). Gradle n’a pas pu fusionner le manifeste faute de SDK; aucun AAB ou certificat inspecté. **P0 signature toujours ouvert, NO GO publication.** Voir les rapports Phase 15.1 dans docs/.

## Phase 15.2 — sécurité backend et isolation (14 décembre 2026)

- ✅ SEC-15.2-01 — 18 endpoints mobiles recensés, matrice méthode/contrôleur/permissions/paramètres/données/tests créée.
- ✅ SEC-15.2-02 — Tests auth ciblés : 5 essais puis 429, utilisateur inactif refusé, bearer absent; 3 tests passés.
- ✅ SEC-15.2-03 — Test d’isolation parent/enfant, sibling, école/année, finance, présence, notes, messages, transport et planning; réussi.
- ✅ SEC-15.2-04 — Tests Phase 16.2 Homework réutilisés sans répéter l’ensemble des cas.
- ✅ SEC-15.2-05 — Typecheck et 13 suites automatisées mobiles réussis.
- 🧪 SEC-15.2-06 — Suite Laravel complète : 162 réussis, 29 échecs (les 29 du baseline Phase 16.2), aucun nouveau.
- ❌ SEC-15.2-P0 — Recette API cible non possible faute d’environnement/comptes synthétiques; production interdite pour les tests.
- ⚠️ SEC-15.2-P1 — API expose les lectures permises à certains rôles staff; définir la portée mobile côté produit avant une éventuelle restriction.
- ❌ SEC-15.2-P0 — Concurrence MySQL non testée; SQLite mémoire n’implémente pas le verrou de ligne.
- ⏳ SIG-15.1-P0 — Signature AAB/manifeste fusionné reste ouverte et indépendante.

Phase 15.2 locale terminée; aucune Phase 15.3, migration, build, commit, push ou déploiement commencé.

## Phase 15.3 — Audit des dépendances (14 décembre 2026)
- ✅ PostCSS 8.5.23 résolu par override 8.x; npm audit 25→23 nœuds (3→2 hauts, 22→21 modérés).
- ✅ TypeScript et 13 suites; Expo install-check; exports Hermes Android/iOS (3.19/3.17 MB); `git diff --check`.
- ⚠️ Expo Doctor 17/18 sur l’état de synchronisation natif/CNG déjà existant.
- ⏳ Deux hauts (`image-size`, `tar`) et 21 nœuds modérés encore ouverts; correctifs principaux exigent mises à jour majeures upstream.
- ⚠️ `git diff --cached --check` échoue sur 5 espaces finaux préexistants; index préservé.
- Détails : `docs/DEPENDENCY_SECURITY_REPORT.md`, `docs/DEPENDENCY_UPGRADE_PLAN.md`. Production NO GO, P0 antérieurs inchangés.

## Phase 15.4 — recette fonctionnelle mobile (14 décembre 2026)
- ✅ 13 suites mobiles + typecheck; PHPUnit MobileApi 16 tests/314 assertions sur SQLite mémoire; Expo install check et exports Android/iOS réussis.
- ⏳ 137 scénarios, 274 exécutions plateforme : BLOCKED (aucun appareil/AVD Android, iOS/Xcode absent, pas d’API recette authentifiée).
- ⚠️ APK release local ancien, versionCode 1, signé Android Debug; aucun AAB de distribution.
- ⚠️ Expo Doctor 17/18; 23 nœuds npm vulnérables (0 critiques/2 hauts/21 modérés); P0 signature et isolation API ouverts.
- Voir les 3 rapports `MOBILE_*`; production NO GO, attendre les prérequis, ne pas commencer 15.5.

## Phase 15.4.0 — harmonisation de marque verte (14 décembre 2026)

- Tokens, composants partagés, surfaces Light/Dark, gradients d’action, Header, Login, onboarding, navigation et couleurs natives harmonisés sur le favicon local vert. Bleu conservé pour les fonctions informatives et certains modules métier; rouge/orange restent sémantiques.
- Icônes Expo/Android, splash Dark/Light, wordmark et illustrations onboarding mis à jour. `expo-splash-screen` ajouté selon la compatibilité SDK 54.
- Contraste calculé depuis les tokens et asserté avec `test:contrast`; détail dans `docs/BRAND_HARMONIZATION_REPORT.md`. Inventaire et références dans `docs/BRAND_ASSETS_INVENTORY.md`.
- Aucune logique métier/API/permission/feature flag, aucun ID/version natif, aucun backend touché. Pas de prebuild, build cloud, commit, push ou déploiement.
- État terrain : aucun ADB/device connecté; captures Light/Dark et rendu natif restent à exécuter. Phase 15.4 mise en pause jusqu’à validation utilisateur de cette identité.

## Mise à jour Phase 15.4 — 14 décembre 2026

La recette appareil a progressé depuis l’inventaire initial : AVD actif temporairement et captures Expo Go onboarding/Login Light/Dark enregistrées. TypeScript, les 13 scripts et exports JS Android/iOS passent. APK debug compile et s’installe, mais son bundle Metro n’est pas chargé. Expo Doctor 17/18 (CNG), test natif complet, iOS et API de recette restent bloqués. Voir les rapports mobile Phase 15.4; aucun résultat de production n’est revendiqué.

## Nettoyage final du projet mobile — 14 décembre 2026

CLEANUP-02 est terminé et vérifié. 17 anciennes icônes Android et 8 modules TypeScript sans référence ont été retirés, soit 26 fichiers / 422 994 octets. Le routage continue de dériver l’onglet actif depuis routes.ts; les écrans actifs, ressources officielles, dépendances, API et flags restent en place. `npm run typecheck`, TypeScript strict `--noUnusedLocals --noUnusedParameters`, les 13 suites, Expo install check, exports Android/iOS et contrôles diff passent. Expo Doctor reste à 17/18 et npm audit conserve 23 avis; détails et comparatifs dans `docs/PROJECT_CLEANUP_REPORT.md`. Tests natifs/appareil non revendiqués.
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

## Typographie globale et homogénéité Accueil — 15 décembre 2026

- ✅ Inter chargé depuis les ressources locales avant l’interface; tokens Regular, Medium, SemiBold, Bold et test de régression.
- ✅ AppSectionHeader commun aux six zones du tableau de bord; liens primaire; cartes rapides responsive Light/Dark; libellé répété retiré.
- ⚠️ Recette appareil/captures encore nécessaire. Cause serveur de la réponse 404 devoirs non établie; aucun accès production tenté.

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
