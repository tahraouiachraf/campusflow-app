# Audit fonctionnel et technique — Exercices et devoirs

**Périmètre :** dépôt Laravel local `MANAHIJ SCHOOL/implementation` et application Expo `manahij-app`, inspection statique le 13 décembre 2026. Aucun endpoint ni données de production n’a été interrogé. Ce document est le seul fichier créé pour cette demande ; aucun code métier n’a été modifié.

## Synthèse

1. **Les exercices existent partiellement sous le concept “travail pédagogique”**, représenté par `LearningItem` et `kind`. Les types réellement validés sont `homework` et `assessment` ; il n’existe pas de moteur d’exercices interactifs démontré.
2. **Les devoirs existent côté web** : création/publication, consignes, date d’échéance et suivi de réalisation booléen avec commentaire.
3. Devoirs et évaluations sont deux types d’un même modèle/table `learning_items`, avec des parcours de consultation distincts (`Learning`/`Homework`/`Grades`).
4. Les routes trouvées sont des routes web Laravel authentifiées qui rendent des pages Inertia et acceptent des formulaires. Aucun endpoint JSON/mobile dédié aux devoirs n’a été trouvé dans le dépôt Laravel examiné.
5. Le mobile possède une route `learning` pour les **notes publiées**, pas pour la liste des devoirs. `MOBILE_FEATURES.grades` contrôle cette page et elle est actuellement masquée/retournée à l’accueil lorsque désactivée.
6. Les parents peuvent consulter les devoirs publiés des classes auxquelles leurs enfants autorisés sont inscrits et enregistrer l’état fait/non fait/commentaire via le parcours web. Les élèves ont le même accès limité à leur inscription personnelle. Ces autorisations sont appliquées côté serveur.
7. Il n’y a pas de preuve de dépôt de réponse, fichier remis par élève, correction automatique, QCM, vrai/faux ou notifications spécifiques aux devoirs.

## Preuves backend

- `routes/web.php` : routes dans le groupe `auth` + `EnsureActiveUser`; sous `/schools/{school}` : `GET /learning`, `GET /assessment-calendar`, `POST /learning`, `PUT /learning/{item}`, `GET /learning/{item}/grades`, `GET /learning/{item}/progress`, `POST /learning/{item}/progress`, `POST /learning/{item}/grades`.
- `app/Http/Controllers/LearningController.php` : `learning()` pagine 20 entrées et masque les brouillons pour les utilisateurs non gestionnaires, sauf ceux dont ils sont auteurs. `saveLearning()` valide classe, matière, type (`homework|assessment`), titre, consignes, échéance, barème, poids, publication et archivage ; accès d’édition limité aux gestionnaires et auteur/enseignant affecté à la matière. `grades()` ne sert que `assessment`; notes/commentaires sont enregistrés par le personnel autorisé. `progress()`/`saveProgress()` ne servent que `homework`; accès en lecture des travaux publiés et portée d’élève limitée à son inscription ou à un enfant lié.
- `database/migrations/2026_10_17_000003_add_school_workflows.php` : `learning_items` contient `classroom_id`, `subject_id`, `period_id?`, `assessment_type_id?`, `author_id`, `kind`, `title`, `instructions?`, `due_on`, `scale`, `weight`, `is_published`, `is_archived`. `grade_records` contient `learning_item_id`, `enrollment_id`, `score?`, `comment?`, `recorded_by`. `homework_progress` contient `learning_item_id`, `enrollment_id`, `completed`, `comment?`, `recorded_by`, contrainte unique par devoir/inscription.
- `app/Models/LearningItem.php`, `GradeRecord.php`, `HomeworkProgress.php` : relations et champs correspondants. Aucun modèle de soumission ou fichier remis n’a été trouvé.
- `app/Services/WorkflowAccess.php`, `SchoolAccess.php`, `SchoolPermissions.php` : contrôles de périmètre établissement/classe/inscription et capacité `learning.manage`; l’inscription du demandeur ou le lien parent-enfant est vérifié lors de la mise à jour du suivi.

### Inventaire des routes réelles

| Fonction | Méthode / route | Paramètres visibles | Rôle / autorisation | Réponse constatée |
|---|---|---|---|---|
| Liste travaux et devoirs | GET `/schools/{school}/learning` | contexte année via `SchoolAccess`; pagination 20 | membre autorisé de l’établissement; brouillons filtrés hors gestionnaire/auteur | Inertia `Learning`, `items`, classes, ressources |
| Calendrier évaluations | GET `/schools/{school}/assessment-calendar` | `month` facultatif `YYYY-MM` | accès école; évaluations publiées sauf auteur/gestionnaire | Inertia `AssessmentCalendar` |
| Créer/modifier | POST `/schools/{school}/learning`, PUT `/schools/{school}/learning/{item}` | champs listés ci-dessus | gestionnaire `learning.manage` ou enseignant affecté; écriture limitée par année | redirection web avec message |
| Progression devoir | GET `/schools/{school}/learning/{item}/progress` | item devoir | personnel/auteur ou travail publié; roster filtré par accès | Inertia `Homework`, roster et suivi |
| Enregistrer progression | POST `/schools/{school}/learning/{item}/progress` | `records[]`: enrollment_id, completed, comment | gestionnaire/auteur ou parent/titulaire lié à l’élève de la classe | redirection web; jusqu’à 500 entrées |
| Notes | GET/POST `/schools/{school}/learning/{item}/grades` | grades: enrollment_id, score, comment | lecture personnel/enseignant/élève-famille via inscriptions; écriture personnel affecté | Inertia `Grades`; formulaire POST |

Ces routes ne sont pas des contrats REST JSON : les réponses consultées sont Inertia/redirections. Les filtres et réponses exacts des composants web doivent être confirmés si une intégration web embarquée est envisagée. Aucune spécification OpenAPI n’a été identifiée dans les dossiers inspectés.

## Matrice Parent / Élève

| Fonction | Parent | Élève | État observé |
|---|---|---|---|
| Voir liste devoirs | Oui, classes des inscriptions de ses enfants autorisés | Oui, classe de son inscription | Web/Inertia seulement |
| Voir brouillons | Non, sauf si également auteur/gestionnaire | Non | brouillons filtrés par publication/auteur |
| Lire consignes/échéance | Oui si publié | Oui si publié | champs `instructions`, `due_on` |
| Marquer fait/non fait et commentaire | Oui, pour enfant lié | Oui, pour son propre enrollment | `homework_progress` ; commentaire limité à 500 caractères |
| Déposer une réponse ou un fichier | Non démontré | Non démontré | aucune API/table dédiée constatée |
| Consulter correction/notes | Oui sur résultats publiés et inscription autorisée | Oui sur sa propre inscription | `GradeRecord`, contrôles `WorkflowAccess` |
| Créer/publier/modifier devoir | Non | Non | personnel pédagogique/enseignant habilité |
| Recevoir notification de devoir | Non vérifié / aucune route spécifique trouvée | Non vérifié / aucune route spécifique trouvée | notifications devoir non constatées |

## Formats et limites fonctionnelles

- Deux types seulement dans la validation : `homework` et `assessment`. `assessment_type_id` référence un catalogue, mais ne prouve pas un moteur QCM ou auto-corrigé.
- Un devoir porte un titre, des consignes textuelles optionnelles et une date limite obligatoire. Pas de champ de pièce jointe dans `learning_items`.
- Les évaluations ont barème/poids et notes/commentaires manuels par inscription. Les rapports agrègent les notes publiées.
- Le suivi devoir est un booléen `completed` plus commentaire, modifiable par famille/élève et personnel autorisé. Ce n’est pas une soumission pédagogique avec réponse ou pièce jointe.
- Pas d’historique de soumissions : contrainte unique par item/enrollment met à jour l’état courant. Les événements d’audit enregistrent l’opération, sans constituer une API de remise.

## État mobile

- `src/features/school/services/schoolApi.ts` : `fetchStudentGrades()` appelle `GET /schools/{schoolId}/students/{enrollmentId}/learning?year=…` et attend `{ grades: GradeItem[] }`. Aucun fetch devoir/exercice trouvé dans ce service.
- `src/features/school/screens/SchoolScreen.tsx` : page `learning` rend “Notes et résultats”; `MOBILE_FEATURES.grades` la masque et redirige vers la page Vie scolaire si désactivée.
- `src/navigation/routes.ts` : route `learning` accessible selon `canViewGrades`; elle pointe donc les résultats, pas les devoirs.
- `HomeScreen` donne un accès rapide à `learning` (notes) ; aucune carte ou résumé d’échéances de devoirs n’a été identifié.
- Aucun écran, type mobile, service, icône dédiée ou traduction identifiée spécifiquement pour homework/exercises/submissions.

## Types d’activités

| Type demandé | État prouvé |
|---|---|
| Devoir classique : consignes et échéance | Disponible côté web |
| Évaluation notée manuellement | Disponible côté web |
| QCM, vrai/faux, réponse libre/numérique, texte à compléter | Non disponible dans le modèle inspecté |
| Dépôt de document / pièce jointe élève | Non disponible / non constaté |
| Exercice à faire dans le cahier | Peut être exprimé dans les consignes, sans type structuré |
| Supports joints par l’enseignant au devoir | Non constatés dans `learning_items` |

## Matrice de disponibilité

| Fonction | Backend | API mobile | Parent | Élève | Action |
|---|---|---|---|---|---|
| Exercices interactifs | Non disponible | Non disponible | Non | Non | Définir le besoin et modèle avec métier |
| Devoirs/consignes | Disponible web | Non disponible | Disponible web | Disponible web | Créer endpoint JSON de lecture avant mobile |
| Cahier de textes | Partiel : modules `courses`, `journal` génériques | Non disponible | Non démontré | Non démontré | Clarifier le module canonique et sa publication |
| Échéances | Disponible sur les travaux | Non disponible | Web | Web | API liste/filtre; règles de date à spécifier |
| Pièces jointes devoir | Non constaté | Non disponible | Non | Non | Modèle, stockage et autorisation à développer |
| Soumission/réponse | Non disponible (état fait/commentaire uniquement) | Non disponible | Non | Non | Définir états, tentatives, formats et limites |
| Correction/notes | Disponible pour évaluations | Grades mobile uniquement | Web + résultats mobile selon feature | Web + résultats mobile selon feature | Ne pas confondre notes et corrections de devoirs |
| Notifications devoir | Non constaté | Non disponible | Non | Non | API/événement et préférence à définir |

## Intégration recommandée et plan

### Intégrable immédiatement

- Aucune intégration mobile complète de devoirs n’est sûre avec les contrats actuels. Le mobile ne peut pas consommer les pages Inertia comme endpoint JSON sans adapter le client et le backend.
- Les résultats d’évaluations déjà servis par `fetchStudentGrades()` peuvent rester dans la page Notes existante si la feature correspondante est autorisée. Ne pas activer `MOBILE_FEATURES.grades` dans le cadre de cet audit.

### Adaptation API/backend requise — priorité P1

1. Ajouter lecture JSON paginée des devoirs publiés filtrée par année, enfant/enrollment autorisé, matière et statut; définir forme, erreurs, timezone et pagination.
2. Ajouter lecture détail avec consignes, échéance, classe/matière et supports, sans exposer les brouillons/élèves tiers.
3. Définir si famille/élève peut uniquement consulter ou aussi modifier le marqueur de réalisation/commentaire. Le web autorise déjà cette dernière action, mais l’API mobile doit reprendre les mêmes garde-fous.
4. Tests serveur dédiés : parent A/enfant A, parent étranger, élève A/élève B, autre établissement, année clôturée, brouillon, auteur/enseignant assigné.
5. Seulement après contrat et autorisations validés : service/type mobile, écran liste/détail, états loading/empty/error, traduction FR/EN, thème, navigation contextuelle enfant et tests.

### À reporter — nouvelle spécification nécessaire

- QCM et correction automatique; dépôts fichiers et historique de tentatives; retours annotés; notifications d’échéance; progression analytique. Cela nécessite décisions produit, schéma, stockage, règles de conservation et API.

Aucune nouvelle permission ne doit être ajoutée avant l’accord métier sur qui peut voir/modifier/soumettre, et sur les contenus accessibles à un parent partageant plusieurs enfants.

## Risques et prérequis

- L’isolation des dossiers dépend des services `SchoolAccess`/`WorkflowAccess` : l’audit statique relève des contrôles dans les méthodes examinées, mais aucun test authentifié HTTP n’a été exécuté.
- Les endpoints Learning sont dans le groupe web `auth` + `EnsureActiveUser`, et répondent par Inertia. L’intégration mobile native a besoin d’un contrat API JSON sécurisé distinct/adapté.
- Le backend présent dans le workspace est local; état et schéma de production non vérifiés. Le rapport ne prétend pas que les données réelles contiennent des devoirs.
- Les endpoints de cours génériques (`courses`, `journal`) dans `ModuleRegistry` sont des enregistrements de workflow génériques; leur présence ne prouve pas une publication élève/famille ni un accès mobile.
- Aucun test d’API authentifié n’a été exécuté ; aucun JSON d’exemple n’est fourni, car les routes concernées rendent des pages Inertia et aucun payload mobile devoir n’a été observé.

## Fichiers de preuve consultés

Backend : `routes/web.php`, `app/Http/Controllers/LearningController.php`, `app/Models/LearningItem.php`, `app/Models/GradeRecord.php`, `app/Models/HomeworkProgress.php`, `app/Services/WorkflowAccess.php`, `app/Services/SchoolAccess.php`, `app/Services/SchoolPermissions.php`, `app/Services/ModuleRegistry.php`, migrations `2026_10_17_000003_add_school_workflows.php` et `2026_10_17_000004_add_service_modules_and_profiles.php`.

Mobile : `src/features/school/services/schoolApi.ts`, `src/features/school/screens/SchoolScreen.tsx`, `src/navigation/routes.ts`, `src/features/home/screens/HomeScreen.tsx`, `src/types.ts`.

**Conclusion :** les devoirs et le suivi basique existent dans le portail web Laravel; les évaluations et notes constituent le second type du même modèle. L’application mobile ne dispose pas d’un module devoirs ni d’un endpoint mobile de lecture/soumission identifié. La première étape d’intégration complète est donc la définition puis l’implémentation d’un contrat API JSON avec tests d’isolation côté serveur, après validation métier.
