# Matrice de sécurité API — CampusFlow Mobile

Date de mise à jour : 14 décembre 2026. Cette matrice distingue les vérifications locales des validations HTTP sur le serveur cible. **Aucun appel à la production n’a été effectué.** Les profils, données, sessions et tests backend sont synthétiques et utilisent SQLite mémoire.

## Contrôles côté application

### Actualités — ajout local du 17 décembre 2026

| Endpoint | Client | Accès et filtrage | Validation locale |
|---|---|---|---|
| `GET /schools/{school}/announcements?year={id}&page={n}` | `fetchAnnouncements` dans `src/features/announcements/announcementsApi.ts` | Bearer; parent/élève uniquement; école, année, audience, inscription active, classe et statut calculés côté serveur; pagination 10 | Contrat et contrôle mobile présents; test HTTP d’intégration API dédié à ajouter. |
| `GET /schools/{school}/announcements/{id}?year={id}` | `fetchAnnouncement` dans le même fichier | Les mêmes règles sont réappliquées au détail; brouillon/archive/non ciblé masqué | Test HTTP dédié à ajouter. |
| `GET /schools/{school}/announcements/{id}/image` | Image React Native avec Bearer | Route privée; visibilité recalculée à chaque requête | Réencodage et accès privé testés côté Web; requête HTTP mobile directe reste à tester. |

Le client ne persiste pas les actualités. Il recharge à l’ouverture, au retour au premier plan et au pull-to-refresh. Notifications push non câblées. Le rapport détaillé est dans le dépôt Web sous `docs/ANNOUNCEMENTS_*`.

| Contrôle | Implémentation mobile | Vérification locale |
|---|---|---|
| Authentification | `src/features/auth/services/authApi.ts` appelle `/auth/login`; `src/services/http/apiClient.ts` ajoute le bearer à l’en-tête `Authorization`, jamais à l’URL. | `npm run test:api-client` (11 assertions), `npm run test:auth` (14), `npm run test:server-url` (8). |
| Session persistée | `expo-secure-store`, session `{serverUrl, token}`; aucun mot de passe conservé. | Vérifications auth existantes; pas d’inspection du stockage natif sur appareil dans cette phase. |
| Origine et TLS | URL revalidée à la saisie et à la restauration; HTTPS exigé en production. | `test:server-url`; aucun contournement TLS repéré dans le client lu. Le manifeste fusionné doit encore être confirmé dans l’artefact. |
| Erreurs | L’enveloppe `data` est décodée; erreurs HTTP mappées vers `ApiError`; aucun dump du corps réseau ou du bearer dans les logs de l’application repéré. | Tests de succès, erreurs HTTP, réseau, timeout et annulation du client. API cible non sondée. |
| Timeout/annulation | XHR avec timeout 25 s, `AbortSignal`, nettoyage des callbacks et rejet contrôlé. | `test:api-client`; annulation et réponse obsolète (scope) testées. |
| Purge/contexte | Logout invalide la session, purge les données de l’utilisateur et réinitialise la navigation; données d’élève sont étiquetées par scope utilisateur/école/année/inscription. | `test:auth`, `test:homework`, vérificateurs école/finance/navigation; vérification statique de `MobileApp.tsx`. |
| Profil sélectionné | Appels aux routes financières, présence et notes dérivent l’`enrollment_id` du profil actuellement autorisé; les réponses tardives sont ignorées/annulées lors du changement de scope. | Tests unitaires/statique mobile et tests backend de scope. Test appareil avec un parent multi-enfants reste requis. |
| Homework | `src/features/homework/homeworkApi.ts` encode les identifiants et envoie les filtres/JSON par le client partagé. | `npm run test:homework` (81 assertions), tests serveur Phase 16.2 réutilisés. Feature flag et écriture de production inchangés/désactivés conformément à la config actuelle. |

## Matrice des routes utilisées ou reconnues

Tous les endpoints mobiles appartiennent au préfixe `/api/v1`. Les noms de fonctions mobiles sont ci-dessous; les tests backend exacts et permissions sont dans `docs/MOBILE_API_SECURITY_VALIDATION.md` du dépôt Laravel.

| Route(s) | Fonction(s) mobile / fichier | Accès serveur attendu | Résultat Phase 15.2 |
|---|---|---|---|
| `POST /auth/login` | `authenticate` — `src/features/auth/services/authApi.ts` | Non authentifiée; compte actif, mot de passe vérifié, limitation 5/min identité+IP et 30/min/IP | Test local 401/201 antérieur; ajout test limite 429 et compte inactif; réussis. |
| `POST /auth/logout`, `POST /auth/password` | `endSession`, `updatePassword` — même fichier | Bearer valide; logout du seul jeton; changement vérifie mot de passe et invalide autres sessions | Réutilisation des tests backend; succès. |
| `GET /me`, `GET /schools` | `fetchCurrentUser`, `fetchAccessibleSchools` — même fichier | Bearer valide; compte/écoles autorisés | Contrôle de session existant; API réelle non vérifiée. |
| `GET /schools/{school}/students` | `fetchStudents` — `src/features/school/services/schoolApi.ts` (réexport `studentsApi.ts`) | Permission staff `students.view` ou inscriptions accessibles; parent lié, élève propre, enseignant affecté | Test élève limité à son inscription et parent limité à son enfant; un sibling et une école étrangère ne ressortent pas dans les nouveaux tests. |
| `GET /schools/{school}/students/{enrollment}/finance` | `fetchStudentFinance` — `schoolApi.ts` (réexport `studentFinanceApi.ts`) | Finance école aux rôles `cashbook.view`, sinon parent/élève et inscription accessible | ID propre réussi; sibling/école/année étrangers rejetés en test local. Aucun appel de paiement ou écriture financière mobile. |
| `GET /schools/{school}/students/{enrollment}/attendance` | `fetchStudentAttendance` — `schoolApi.ts` | Enregistrement accessible, dates dans l’année, fenêtre bornée | Enregistrement propre réussi; sibling et année étrangère rejetés. |
| `GET /schools/{school}/students/{enrollment}/learning` | `fetchStudentGrades` — `schoolApi.ts` | Notes publiées de la classe et de l’année de l’inscription autorisée | Inscription propre vide et sibling rejeté. Le flag notes n’a pas été activé. |
| `GET /schools/{school}/timetable` | `fetchTimetable` — `schoolApi.ts` | Classes via inscription/permission/affectation, école et année | Route liée à l’école autorisée; données croisées non rendues par le test école/scope. |
| `GET /schools/{school}/transport/students` | `fetchTransportStudents` — `schoolApi.ts` | `services.manage`, mois dans l’année | Parent/élève interdits; endpoint serveur testé. Fonction non disponible aux rôles famille. |
| `GET /schools/{school}/messages` | `fetchSchoolMessages`, `fetchUnreadMessages` — `schoolApi.ts` | Filtre impératif sur destinataire = utilisateur Bearer et school_id | Messages propres seulement, autre destinataire/école exclus, compteur cohérent. |
| `GET /schools/{school}/finance/reports` | Non appelé par les écrans famille observés | `cashbook.view` (rôle autorisé côté serveur) | Parent/élève refusés; route auditée même si elle n’est pas consommée par l’interface famille. |
| `GET .../homework`, `/summary`, `/{homework}` | `fetchHomework`, `fetchHomeworkSummary`, `fetchHomeworkDetail` — `homeworkApi.ts` | Parent/élève; enfant lié ou dossier élève propre; contenu publié et classe/année/école concordantes | Couverture Phase 16.2 réutilisée, pas rejouée intégralement. |
| `PUT .../homework/{homework}/progress` | `updateHomeworkProgress` — `homeworkApi.ts` | Même scope; année ouverte; champs validés, auteur serveur, contrainte d’unicité | Couverture Phase 16.2 réutilisée; aucune activation ou écriture en production. Concurrence MySQL non vérifiée. |

## Scénarios recette à exécuter sur une préproduction isolée

| ID | Scénario | Attendu | État |
|---|---|---|---|
| API-15.2-01 | Sans bearer puis bearer expiré/révoqué/inactif | 401 sans donnée personnelle | Partiellement validé localement; expiration/révocation/inactivité backend testées. API réelle à exécuter. |
| API-15.2-02 | Parent A change `{school}` vers B | 403/404 et aucune donnée B | Validation locale backend pour étudiants, finance élève, messages et planning; HTTP préproduction requis. |
| API-15.2-03 | Parent A remplace `{enrollment}` par enfant non lié dans A/B | 404 sans nom, facture ou statut | Validé localement pour élèves, finance, présence, notes et devoirs; HTTP préproduction requis. |
| API-15.2-04 | Une année change vers étrangère/inexistante/clôturée | 404/422 selon contrat; aucune inscription voisine | Validé dans les tests locaux de domaines; MySQL/serveur cible non validés. |
| API-15.2-05 | Messages unread/pagination et destinataire falsifié | Seuls les messages reçus par l’utilisateur sont visibles | Destinataire contraint par le serveur; pas de paramètre recipient accepté; scénario local réussi. |
| API-15.2-06 | Login répétitif et utilisateur inactif | 401 puis 429; aucune session créée | Test local réussi. |
| API-15.2-07 | Homework PUT avec `recorded_by`, school/enrollment forgés, doublon et année close | Champs forgés ignorés, auteur Bearer, une seule ligne, écriture close refusée | Tests Phase 16.2 réussis sur SQLite; concurrence MySQL et recette restent ouvertes. |
| API-15.2-08 | Changement d’école/année/enfant pendant une requête lente | Ancien contenu non affiché après changement | Garde scope + annulation vérifiées par tests du client; reste à valider sur appareil avec trafic réel. |
| API-15.2-09 | Profil staff uniquement | L’interface famille ne s’ouvre pas; permissions API restent serveur | UI garde de profil existante; serveur accepte des permissions staff pour certains endpoints. Décision du produit sur l’accès mobile staff à clarifier avant toute modification de rôle. |

## Risques ouverts

- **P0 isolation de l’API cible :** les tests démontrent le code local, pas le déploiement réel. Aucun serveur de préproduction/comptes synthétiques n’était disponible; production interdite pour cette recette.
- **P1 périmètre de rôle mobile :** l’API Laravel autorise certaines lectures staff selon les permissions existantes. Le client filtre ses écrans par profil mais ne constitue pas une barrière réseau. Ne pas considérer le flag UI comme autorisation serveur; ne pas changer les rôles sans décision métier et couverture de compatibilité.
- **P0 Android indépendant :** le certificat du véritable AAB et le manifeste fusionné restent à vérifier (voir `ANDROID_SIGNING_VALIDATION.md`).
- **MySQL concurrency :** aucun service MySQL de test isolé; le verrou SQLite ne simule pas `SELECT … FOR UPDATE`.

**Résumé tests mobile du 14 décembre 2026 :** `npm run typecheck` et les 13 suites (`test:api-client`, `test:server-url`, `test:navigation`, `test:auth`, `test:home`, `test:school`, `test:finance`, `test:messages`, `test:profile`, `test:feedback`, `test:contrast`, `test:i18n`, `test:homework`) passent. Ce résultat ne vaut pas validation appareil ou API hébergée.
