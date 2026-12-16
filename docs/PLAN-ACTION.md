## État courant — 14 décembre 2026

Phases 01–14 et 16.1–16.4 : implémentation locale documentée et vérifications automatisées relancées. Phase 15 non clôturée. Recette, sécurité P0, signature de production, métadonnées store et validations appareil restent ouvertes. Aucun travail des Phases 17–21 démarré. Verdict Android/iOS/production : NO GO.

---
# Plan d’action — application mobile Manahij

**Emplacement :** `C:\NDev\Projets\reactnative\manahij-app`
**Technologie :** Expo + React Native + TypeScript  
**État au 11 décembre 2026 :** Phases 01–12 réalisées techniquement, avec validations appareil/backend encore ouvertes selon les phases. Phase 13 en validation finale; contrôles backend d’isolation et de signature release P0 restent ouverts. Aucun pourcentage global déclaré car les mesures appareil/production ne sont pas disponibles.

## Structure du code mobile

- `src/MobileApp.tsx` : navigation, état de session et chargement des données API.
- `src/screens/` : écrans d’authentification, accueil, élèves, vie scolaire, finances et rapports.
- `src/components/Shared.tsx` : cartes, indicateurs et lignes communes aux pages.
- `src/theme.ts` : couleurs, styles et éléments de présentation partagés.
- `src/api.ts`, `src/types.ts`, `src/utils.ts` : client API, contrats de données et fonctions communes.

## État par statut

| Statut | Éléments |
|---|---|
| **Fait** | Projet Expo configuré, identité visuelle Manahij, navigation mobile, écrans Accueil, Élèves, Finances, Rapports financiers et Portail web. |
| **Fait** | Connexion native à `/api/v1/auth/login`, chargement du profil et des écoles autorisées ; le jeton est conservé dans `expo-secure-store`, vérifié auprès de l’API au redémarrage et supprimé à la déconnexion ou à l’expiration. Le mot de passe n’est jamais enregistré. |
| **Fait** | Accueil, liste/recherche d’élèves, dossier financier, rapports par période, modes de paiement et annulations avec motif chargés depuis l’API. |
| **Fait** | Dossier financier par élève : synthèse facturée/réglée/solde, statut global, mensualités en grille de deux colonnes, filtres par état, détail des prestations et historique des règlements, y compris les annulations. Le mois provient uniquement de la période de facture retournée par l’API. |
| **Fait** | Les exports et le générateur de reçus PDF ont été retirés du parcours mobile conformément au design demandé. Les dépendances `expo-print` et `expo-sharing` restent inutilisées dans les manifestes, en attente de mise à jour possible des fichiers npm. |
| **Fait** | Notifications locales pour les nouveaux messages détectés pendant que l’application est ouverte, compteur des messages non lus et ouverture directe de la boîte depuis la notification. |
| **À raccorder** | Notifications push quand l’application est fermée : l’API actuelle ne reçoit pas les jetons des appareils et ne déclenche pas d’envoi. Il faut une route d’enregistrement/révocation des jetons et un service d’envoi côté serveur, plus l’identifiant de projet Expo et sa configuration. |
| **Fait** | Onglet Vie scolaire avec une page d’accès et des écrans séparés pour l’emploi du temps, les présences, les notes publiées, le transport par mois (selon le rôle) et les messages reçus. Les pages partagent le même en-tête, les mêmes cartes et les mêmes listes. |
| **Fait** | Configuration de l’adresse de l’école et accès au portail web intégré. |
| **En cours** | Vérifier le démarrage Expo et les parcours sur appareil Android/iOS. |
| **Fait** | API Laravel versionnée `/api/v1` : connexion/déconnexion, profil et écoles, tableau de bord, élèves paginés, dossiers financiers, présences, notes publiées, emplois du temps, transport par mois, boîte de réception et rapports en lecture seule. Contrat : `C:\xampp\htdocs\manahij-school\API-MOBILE-V1.md`. |
| **Fait** | Stockage sécurisé de la session : jeton lié à l’adresse de l’école ; une session d’une autre adresse est supprimée et un jeton expiré est effacé localement. |
| **Fait** | Pagination incrémentale des élèves et messages depuis les métadonnées de l’API, avec chargement « Charger la suite » sans rechargement complet de l’écran. |
| **En attente** | Notifications, tests sur appareils, icônes et builds signés pour distribution. |

## Prochaines étapes

1. Ajouter la route serveur d’enregistrement/révocation des jetons et l’envoi Expo Push après création d’un message ; ajouter aussi l’API « marquer comme lu » pour synchroniser le compteur depuis le mobile.
2. Récupérer/configurer l’identifiant de projet Expo et tester les push sur appareils physiques Android/iOS avec l’URL HTTPS de l’école.
3. Préparer l’icône et les builds signés de préproduction.

## Démarrage local

```bash
npm run typecheck
npx expo start
```

L’onglet **Portail** ouvre l’application web configurée dans les paramètres. Les écrans mobiles lisent les données de l’établissement via l’API v1. Les opérations financières restent en lecture seule dans l’application mobile.

## Responsive — progression au 2026-12-07

- Fait : métriques de breakpoint et hook `useResponsive`; type responsive en paliers dans le composant `Text`; taille d’icônes centralement adaptée; header, navigation, layout tablette, carte utilisateur et EmptyState branchés.
- Vérifié : TypeScript, export Expo Android et captures émulateur aux dimensions logiques 320×566, 411×914, 768×1024, plus texte système 1.3; clair/sombre vérifiés sur les écrans consignés dans `docs/TASKS.md`.
- Fait pendant le contrôle : reset du scroll partagé au changement d’onglet/sous-page dans `MobileApp.tsx`, pour éviter qu’une vue (ex. Vie scolaire) hérite de l’offset de la précédente. Contrôle visuel Android sombre confirmé.
- À faire : parcourir les autres écrans, formulaires, modales et erreurs sur petits/grands écrans; vérifier français/anglais, iOS, iPad, technologies d’assistance et réduction d’animations.
- Statut : en cours, pas de déclaration de conformité responsive globale.

## Refonte globale du Design System — progression au 2026-12-07

- Réalisé : palettes Light/Dark harmonisées dans `src/theme.ts` et `src/theme/tokens.ts`; `AppHeader` authentifié affiche les informations réelles de l’utilisateur, l’établissement et l’année scolaire; arrière-plan SVG animé partagé, adapté à AppState et à la réduction du mouvement; actions du header translucides; navigation/Menu/Messages harmonisés.
- Vérifié : `npm run typecheck` et `git diff --check` réussis; export bundle Android réussi.
- À traiter : Expo Doctor 16/18; avertissement de schéma sur `android.usesCleartextTraffic` et configuration native non synchronisée avec `app.json`. Évaluer ces réglages séparément, sans compromettre la sécurité réseau.
- Vérification visuelle : émulateur Android indisponible/écran noir dans cette session; captures réelles Light/Dark et vérification iOS restent ouvertes.

## Navigation et Vie scolaire — progression au 2026-12-07

- Fait dans le code : BottomNavigation garde Home, Enfants, Vie scolaire, Messages et Profil; l’icône Vie scolaire est le chapeau de diplômé. Paiements reste un accès de Menu/Home/dossier enfant, jamais un sixième onglet.
- Fait dans le code : ajout de Paiements au Menu; l’ouverture va directement au dossier financier si l’enfant est déjà sélectionné ou unique, et demande le choix d’un enfant si plusieurs profils ne sont pas encore sélectionnés.
- Fait dans le code : Notes mobile contrôlées par `MOBILE_FEATURES.grades = false`; raccourcis masqués, route protégée, requête API retirée. Les composants/modèles restent disponibles et le portail web n’est pas modifié.
- Fait dans le code : cartes Messages et Notes redondantes retirées du hub Vie scolaire; un aperçu montre jusqu’à trois cours récurrents et un événement d’assiduité si l’API a fourni ces éléments.
- Fait dans le code : calendrier d’assiduité mensuel rendu à partir des événements réellement reçus; jours sans événement restent non classés. Références aux résultats enlevées des textes Home/onboarding.
- Vérifié : TypeScript, export Expo Android et diff check réussis.
- À vérifier : l’émulateur n’a pas chargé ce bundle et ne répond plus aux commandes `input`/`activity`; relancer l’émulateur/app avant captures et essais de clic. Les parcours multi-enfants, iOS, FR/EN, clair/sombre et états métier restent ouverts. Voir `NAV-SCH-01` dans `docs/TASKS.md`.
- Limite des APIs actuelles : l’emploi du temps expose des jours/heures récurrents, mais pas de dates de semaine ni de fuseau horaire établissement; une navigation entre semaines datées n’est donc pas ajoutée. Les écrans n’inventent pas ces données.

## Login Premium — progression au 2026-12-07

- Ajout d’un fond dédié de vagues SVG animées au Login; ne modifie pas le fond partagé de l’onboarding. Vagues supérieures et inférieures, lignes fines, points lumineux et mouvement natif lent, coupé avec Reduce Motion et pendant l’arrière-plan.
- Login harmonisé Light/Dark avec palette centralisée, logo officiel sans halo, Campus/Flow colorés selon le brief, champs et bouton conservés et lisibles.
- Liens légaux et d’aide conditionnés à des HTTPS publics configurés dans les extras Expo (`privacyPolicyUrl`, `termsOfUseUrl`, `supportUrl`). Les textes légaux restent affichés même si les destinations sont absentes; seuls les textes dont l’URL est valide sont interactifs. Le copyright reste visible. Les destinations officielles restent en attente.
- Vérifications finales après la dernière intégration : `npm run typecheck`, export Android et `git diff --check` réussis; Expo Doctor 16/18 (schéma `android.usesCleartextTraffic` et synchronisation app.json/projets natifs déjà signalés). Pas de revue sur appareil possible : ADB est absent.

### Ajustement de la maquette Login — 2026-12-08

- Le logo officiel est agrandi et le nom CampusFlow, le titre Welcome/Bienvenue et le formulaire suivent une hiérarchie plus proche de la nouvelle référence. Les couleurs Light et Midnight Blue sont centralisées dans `theme.ts`; le dégradé du bouton comporte les trois arrêts cyan/bleu demandés.
- Ajout d’un campus vectoriel local dans `src/features/auth/components/SchoolCampusIllustration.tsx`, avec ambiance diurne/nocturne et palette partagée; l’illustration se réduit sur les écrans courts et disparaît quand le clavier s’ouvre.
- Les vagues animées et leurs réglages Reduce Motion/app en arrière-plan sont réutilisés. L’API d’authentification, la validation, la visibilité du mot de passe, les états d’erreur et le chargement du bouton ne changent pas.
- Les libellés légaux et leur séparateur sont toujours visibles; chaque lien est interactif uniquement si son URL est valide. Le copyright est toujours affiché.
- Vérifié : `npm run typecheck`, export Expo Android et `git diff --check` réussis. Pas de test visuel interactif sur appareil (ADB indisponible dans la session); le rendu exact et le parcours clavier restent à confirmer sur iOS/Android.

## Emploi du temps / Timetable — progression au 2026-12-08

- Remplacé le bloc de cours vide par une sélection d’élève, une navigation de semaine, un calendrier horizontal de sept jours, le résumé dynamique de la journée, une timeline triée et un détail de cours en BottomSheet.
- Les données de planning restent celles de l’API existante; jours/heures/classes/enseignants/salles sont affichés sans valeurs fictives. La page de planning garde ses Skeletons, ses erreurs avec Réessayer et ses états vides compacts.
- Diagnostic serveur : l’endpoint fournit des créneaux récurrents par jour de semaine, sans date d’occurrence, validité, exceptions, vacances, jours fériés, statut d’annulation ou timezone scolaire. Les semaines précédentes/suivantes représentent donc le motif récurrent, explicitement indiqué; aucune pause officielle ou période de vacances n’est déduite.
- Vérifié : TypeScript et export Android réussis. Expo Doctor 16/18; deux alertes de configuration préexistantes restent à traiter (`android.usesCleartextTraffic` non reconnu par le schéma app.json et réglages app.json non synchronisés vers les dossiers natifs). ADB n’est pas installé, donc pas de capture ou de test tactile sur appareil cette fois.
- Complété le 2026-12-08 : mise à jour des statuts temporels toutes les 30 secondes, animations légères avec support de Réduire les animations, durée cachée pour les données horaires invalides, traduction anglaise des nouveaux statuts et indication des intervalles calculés entre cours.
- Limite : les statuts et intervalles sont déduits du calendrier récurrent et de l’heure locale du téléphone; ils ne représentent pas un statut officiel de séance, une pause officielle ou un fuseau horaire fourni par l’école.
- À faire : relancer l’export Android et effectuer une revue visuelle Light/Dark, FR/EN, changement de mois/année, sélection multi-enfants et limites d’année sur émulateur/appareil Android/iOS dès que l’ADB ou un appareil est disponible.

## Sélection globale des élèves — progression au 2026-12-08

- La sélection active est portée par `MobileApp` et son périmètre inclut l’utilisateur, l’établissement et l’année scolaire. Les lignes d’un autre périmètre sont masquées dès le changement; le setter n’accepte qu’un élève présent dans la liste API actuelle.
- Après récupération de la liste non filtrée : aucun élève efface l’état actif; un ou plusieurs élèves reçoivent une sélection initiale automatique. La sélection reste ensuite partagée entre les onglets et sous-pages.
- Les sélecteurs sont conditionnés à plusieurs profils réellement disponibles. Les sélecteurs partagés sont utilisés sur Home/Vie scolaire, finances, présences et notes; le planning conserve son bottom sheet de choix multi-profils et peut charger les pages suivantes.
- Les requêtes élève-spécifiques restent gardées par `selectedStudent`; aucun appel finance, note ou présence ne part avec une sélection vide. Les états de chargement, d’erreur et d’absence de dossier sont séparés.
- Vérifié : `npm run typecheck`, export Android Expo et `git diff --check` réussis après les dernières retouches. Aucun test d’interaction appareil n’est disponible dans cette session (ADB absent). Voir `STUDENT-SELECTION-01` dans `docs/TASKS.md`.
- À valider sur appareils : zéro/enfant unique/fratrie, changement depuis chaque écran, accès à la pagination, changement d’établissement, retour après rafraîchissement et révocation d’un lien enfant pendant la session.

## Nettoyage technique et restructuration — 2026-12-08

| Phase | Statut | Résultat / suite |
|---|---|---|
| 1. Audit complet | ✅ Terminé | Architecture, entrées, dossiers, imports, écrans, composants, assets, dépendances, API, traductions, scripts, configurations natives, fichiers temporaires et logs inspectés. Mesures avant/après consignées dans `docs/CLEANUP_REPORT.md`. |
| 2. Sécurisation Git | ✅ Terminé | État initial sur `develop`, 29 changements locaux indexés préexistants; branche `refactor/project-cleanup` créée sans réinitialiser ni écraser les changements. |
| 3. Imports et variables | ✅ Terminé | 48 signalements initiaux `noUnusedLocals/noUnusedParameters` corrigés dans les imports/types/variables morts. Vérification stricte relancée sans diagnostic. |
| 4. Fichiers inutilisés | ✅ Terminé | Dix wrappers `src/screens` et `SchoolHeroIllustration.tsx` retirés après recherche des imports statiques/dynamiques, routes et références; dossiers vidés contrôlés. |
| 5. Composants | ✅ Terminé | Composants partagés actifs conservés; pas de doublon actif confirmé au-delà de l’ancienne illustration. Aucun comportement partagé modifié. |
| 6. Screens | ✅ Audité | Tous les écrans actifs de `src/features` conservés, y compris la fonctionnalité Notes masquée par le feature flag. |
| 7. Assets | ✅ Audité | Les cinq assets sont conservés; icône utilisée par le header, auth et Expo; images d’onboarding référencées; wordmark conservé comme asset de marque non référencé à l’exécution. |
| 8. Dépendances | ✅ Audité | Les 17 dépendances runtime et deux devDependencies sont conservées; vérifiées dans les imports, plugins Expo, scripts, EAS ou dépendances de pair. `expo install --check` passe. |
| 9. API et services | ✅ Audité | Client HTTP, services par feature et PDF sont référencés; aucun endpoint, payload ou contrat modifié. Aucun log de débogage ou secret affiché détecté dans `src`. |
| 10. Design System | ✅ Audité | Styles visibles, tokens et animations conservés; seuls des imports morts retirés. Aucun changement palette/dimension/UX dans cette passe. |
| 11. Traductions | ✅ Audité | Dictionnaire anglais conservé; le français sert de clé/fallback (`t(fr, value) -> value`), donc aucun libellé ne pouvait être supprimé sans risque de casser des accès dynamiques. |
| 12. Dossiers | ✅ Terminé | Architecture feature-first existante conservée; retrait du niveau `src/screens` redondant. Aucune hiérarchie cible vide créée. |
| 13. Documentation | ✅ Terminé | README, architecture, checklist et rapport mis à jour avec les mesures et résultats finaux. |
| 14. Non-régression | 🧪 En cours | TypeScript standard/strict, Expo install check, exports JavaScript Expo Android/iOS avec `--no-bytecode` et `git diff --check` réussis. Expo Doctor reste à 16/18 avec deux alertes; compilations natives Gradle/Xcode et tests sur appareils restent à faire. |
| 15. Audit final | 🧪 En cours | Références et mesures avant/après documentées; branche et changements préexistants vérifiés. Deux alertes Expo Doctor et validation native/appareil restent ouvertes. |

Le projet ne déclare pas de runner unit/integration/E2E ni de lint. Les interactions visuelles sur appareil restent à vérifier lorsqu’un Android/iOS avec ADB ou un simulateur est disponible. Aucun changement aux identifiants, API, autorisations ou fonctionnalités n’a été fait.

## Login minimal premium — 2026-12-08

| Phase | Statut | Résultat / suite |
|---|---|---|
| Retrait de l’illustration et des cercles | ✅ Terminé | Le bâtiment SVG et son composant non partagé ont été retirés; aucune référence ne subsiste. |
| Branding, champs et bouton | ✅ Terminé | Proportions et espacements rapprochés de la maquette; bouton inactif en bleu doux, états du formulaire et logique d’authentification conservés. |
| Vagues et palettes | ✅ Terminé | Vagues SVG de coin, palette par thème centralisée, animations lentes et prise en compte de Reduce Motion et de l’état de l’application. |
| Responsive et footer | ✅ Terminé | Safe Area, défilement/clavier et footer légal avec copyright conservés; footer placé en bas quand la hauteur disponible le permet. |
| Vérification | ✅ Terminé | TypeScript standard/strict, exports JavaScript Expo Android/iOS et `git diff --check` réussis; captures Light et Dark inspectées sur l’émulateur Android et sauvegardées dans `docs/screenshots/`. |

Le contenu, les API d’authentification, les sessions et le comportement des URL légales restent inchangés. L’aperçu Dark a été rendu avec une surcharge temporaire locale de la prop, puis restaurée; la persistance du choix sombre et les compilations natives Gradle/Xcode restent hors vérification.
## Timetable — progression au 2026-12-08

- Réalisé : écran planning spécialisé avec calendrier lundi-dimanche, navigation des semaines dans les limites de l’année scolaire, résumé du jour et timeline triée.
- Réalisé : profil élève réutilisé, matières/enseignants/salles/durées et statuts temporels tirés des lignes API disponibles; skeleton dédié, erreur conservée via le retry existant et EmptyState compact.
- Vérifié : `npm run typecheck` et exports Expo Android/iOS réussis.
- À vérifier : contrôle visuel Light/Dark, tailles compactes/tablette et parcours de sélection élève sur appareil Android/iOS. `adb` et Expo Doctor ne sont pas présents dans ce checkout; `git diff --check` est indisponible car Git ne reconnaît pas ce dossier comme worktree.
- Limite API : les dates du calendrier ne sont pas des dates de cours renvoyées par le serveur; seules les récurrences par jour de semaine sont connues.

## Mise à jour UI globale — 10 décembre 2026

Un premier lot de centralisation est intégré : tokens sémantiques Light/Dark et responsives, primitives `AppPrimitives`, composition des panneaux financiers à travers ces primitives, `AppFooter` partagé Login/Profil et section Account sur Profil. Les imports historiques restent disponibles pour permettre une migration progressive sans interrompre les écrans métier. Les APIs, permissions et flux de session ne sont pas modifiés.

Vérifications exécutées : TypeScript réussi; `expo install --check` réussi; Expo Doctor 16/18, avec les deux avertissements de configuration Android/Prebuild décrits dans `DESIGN_SYSTEM.md`. Aucun script lint/tests n’est présent. La migration de tous les screens et le contrôle visuel iOS/Android restent ouverts; la centralisation de fondation ne vaut pas validation exhaustive de l’interface.

## Plan d’action UX — 15 phases indépendantes

Chaque phase peut être développée et contrôlée séparément. Les Phases 01 à 07 sont implémentées; des contrôles terrain restent ouverts pour les Phases 04 à 07. La Phase 06 est techniquement validée par l’utilisateur; ses contrôles terrain sont conservés et n’empêchent pas la Phase 07.

| Phase | Périmètre livrable | Fichiers / domaines concernés | Statut |
|---|---|---|---|
| 01 | Audit global, anomalies P0–P3, état initial des contrôles | `docs/UX_AUDIT.md`, `docs/AUDIT_REPORT.md`, `docs/TASKS.md`, `docs/PLAN-ACTION.md` | ✅ Audit réalisé et validé |
| 02 | Centraliser les tokens Light/Dark et les règles graphiques; migrer les palettes répétées ciblées et documenter contraste/métriques | `src/theme/tokens.ts`, `src/theme.ts`, Home, Menu, Élèves, Profil, Vie scolaire, finances, documents Design System | ✅ Code et vérifications techniques terminés; revue visuelle appareil différée et signalée |
| 03 | Centraliser les composants UI partagés et migrer les usages prioritaires Menu, Profil, Élèves, Messages et finance | `src/shared/components`, `src/features`, `src/components` | ✅ Implémentation et contrôles techniques terminés; contrôle appareil ouvert |
| 04 | Sélection 0/1/multiples, identité sélectionnée et cohérence inter-écrans | État racine, élèves, finance, timetable, présence, notes | 🧪 Implémentée; validation API/appareil restante |
| 05 | Navigation globale, routes, historique, gardes et synchronisation BottomNavigation | Navigation, Menu, MobileApp | ✅ Implémentée et validée par l’utilisateur; appareil restant |
| 06 | Login, session, erreurs localisées et paramètres serveur | Auth, stockage local, messages d’erreur | 🧪 Code et contrôles statiques passés; validation terrain restante |
| 07 | Accueil et navigation : hiérarchie, raccourcis, destination active par rôle | Home, header, menu, BottomNavigation | ⏳ À réaliser |
| 08 | Élèves et dossiers : recherche, pagination, sélection et absence de résultat | Students, cartes et recherche | ⏳ À réaliser |
| 09 | Vie scolaire : emploi du temps, présence, notes, messages, transport | Écrans School et sous-pages | ⏳ À réaliser |
| 10 | Paiements et rapports : résumé, période, historique et états sans données | Finance, StudentFinance, Reports | ⏳ À réaliser |
| 11 | Profil et compte : sécurité, confidentialité, assistance et déconnexion | Profile, Account, liens légaux | ⏳ À réaliser |
| 12 | Migration UI page par page et adoption des composants : cartes, champs, badges, listes, états et animations | Onboarding, Auth, Home, Menu, Élèves, Vie scolaire, finance, rapports, Profil | ⏳ À réaliser |
| 13 | Responsive et accessibilité : Dynamic Type, lecteur d’écran, contraste, Reduce Motion | Android/iOS, petits/grands écrans/tablettes | ⏳ À réaliser |
| 14 | Performance, réseau et sécurité mobile | API, annulation, cache, stockage, manifeste, permissions | ⏳ À réaliser |
| 15 | Non-régression et préparation store, preuves et rapport final | Tests automatisés, appareils, EAS/Play/App Store | ⏳ À réaliser |

### Séquence et garde-fous

1. Les Phases 01 à 03 ont été réalisées. La revue visuelle appareil des Phases 02 et 03 reste explicitement ouverte.
2. Phases 04 et 05 sont implémentées; leurs validations API/appareil restent suivies séparément. La Phase 05 a été validée par l’utilisateur.
3. La Phase 07 est implémentée; attendre sa validation explicite avant de commencer la Phase 08.
4. Chaque phase future aura des critères d’acceptation, des fichiers touchés et des contrôles réels consignés dans `TASKS.md`.
5. Un résultat de compilation ne sera pas présenté comme preuve de validation visuelle ou de test fonctionnel.
6. Les corrections de signature et de conformité backend seront traitées avec accès/configuration adéquats, sans exposer de secrets dans les rapports.

## Phase 04 — Profils et expérience personnalisée (10 décembre 2026)

Implémentation mobile réalisée : résolution explicite du rôle parent/élève, sélection globale automatiquement définie uniquement pour un dossier unique, choix explicite en cas de plusieurs enfants, état d’ambiguïté pour plusieurs dossiers d’un compte élève, carte de profil scolaire propre à l’élève, accès « Mes enfants » réservé au parent, états vide/erreur/année absente distincts, retry et assistance officielle configurée. Les données d’établissement sont scoppées par utilisateur/école/année et effacées à la déconnexion.

Tests isolés : 10 assertions du résolveur rôles/sélection passées. TypeScript vérifié. Aucun contrat, endpoint, rôle métier ni backend modifié. API réelle, changement de profil sur appareil, erreurs réseau, Dark/Light et interactions iOS/Android restent à vérifier. La Phase 07 est maintenant implémentée; la Phase 08 reste en attente de validation.

## Phase 05 — Navigation globale (10 décembre 2026)

État : implémentation validée par l’utilisateur; vérifications terrain toujours ouvertes. Routes typées et gardées, Menu/BottomNavigation centralisés, onglet actif dérivé de l’écran, Finance neutre, PageHeader partagé, Retour Android et restauration du scroll. TypeScript, dépendances Expo, diff, 25 assertions et exports Expo Android/iOS réussis. Expo Doctor affiche 15/18 : deux alertes de configuration préexistantes et une réponse inattendue de React Native Directory.

## Phase 06 — Authentification et gestion de session (10 décembre 2026)

Le Login garde sa maquette, ses vagues, ses animations pertinentes et AppFooter. `AuthenticationScreen` utilise maintenant `AppInput`, `AppIconButton` et `AppButton`; les champs requis affichent leurs erreurs à proximité, gardent les props d’autofill et ne valident pas l’identifiant comme un e-mail. Les espaces du mot de passe ne sont jamais supprimés. Un verrou synchrone empêche les requêtes de connexion doublées. Les réponses sont traduites en erreurs utiles pour identifiants, réseau, délai, refus d’accès et indisponibilité du serveur, sans rendre le texte brut du backend.

La restauration attend les préférences thème/langue avant l’interface et vérifie le jeton SecureStore. Une erreur réseau ou 403 ne supprime pas la session stockée; un 401 la supprime. La déconnexion vide immédiatement l’état local et réinitialise les routes, les données scolaires/financières/messages et les secrets en mémoire, puis tente la révocation API sans bloquer l’utilisateur. Le compteur de génération invalide les réponses asynchrones appartenant à une ancienne session; les invalidations simultanées 401 sont dédupliquées.

**Fichiers créés :** `src/features/auth/authenticationRules.ts`, `src/features/auth/verify-auth.cjs`. **Aucun** endpoint, payload, rôle, permission, dépendance npm, fichier natif ou signature n’a été modifié.

Vérifications : `npm run typecheck` réussi; `npm run test:auth` 14 assertions; `npm run test:navigation` 25 assertions; `npx expo install --check` conforme; `npx expo-doctor` 15/18 (deux alertes de configuration préexistantes et une réponse annuaire inattendue); exports JavaScript Expo Android/iOS réussis à 1013 modules; `git diff --check` sans erreur de whitespace (avertissements CRLF). Aucune compilation native, revue visuelle, capture ou connexion backend de test n’a été effectuée.

État : 🧪 contrôles de code passés; tests terrain AUTH-01..27 en attente d’un appareil et d’un compte/backend de test autorisé. L’implémentation technique est validée par l’utilisateur; ces tests sont maintenus dans le backlog sans bloquer la Phase 07.

## Phase 07 — État

- [x] Auditer les composants Home, shell, profils, rôles, routes, thème et sources API existants.
- [x] Personnaliser l’accueil au profil connecté; garder les raccourcis autorisés et la sélection partagée.
- [x] Présenter calendrier récurrent, assiduité justifiée/non justifiée, paiements et messages à partir des vraies réponses API.
- [x] Charger emploi du temps et messages en parallèle avec rendu indépendant; préserver les données valides pendant les retries.
- [x] Ajouter des relances ciblées et des cas helper testés (22 assertions Home).
- [x] Vérifier typecheck, scripts Auth/Navigation, Expo install, exports Android/iOS et diff whitespace.
- [ ] Validation visuelle Light/Dark FR/EN et compte de démonstration sur appareil. `adb devices` ne détecte aucun appareil dans l’environnement actuel.

État : 🧪 code et bundles JS validés; pas de build natif ni de validation réelle serveur/appareil. Les deux alertes Expo Doctor existantes sont documentées et restent hors périmètre. Attendre la validation explicite de cette phase avant la Phase 08.


### Vérification Phase 07

Code et scripts vérifiés; exports Android/iOS réussis. Expo Doctor : 16/18, deux alertes de configuration native préexistante. Validation visuelle appareil/API en attente.


Phase 07 : les erreurs affichent une action de relance propre à chaque bloc (emploi du temps, assiduité, finances, messages). Cela remplace la limitation de rafraîchissement global mentionnée dans la première note UX.

### Correctif Phase 06 — synchronisation de thème

- [x] Diagnostiquer l’écart Login / écrans authentifiés.
- [x] Transmettre au Login et à l’onboarding le thème global restauré; supprimer leurs replis Light locaux.
- [x] Suivre Appearance sans préférence locale et préserver le choix explicite après déconnexion.
- [x] Synchroniser le StatusBar pendant la restauration.
- [x] TypeScript, Auth (14), Navigation (25), assertions thème (11) et diff check réussis.
- [ ] Vérifier visuellement Light/Dark sur émulateur ou appareil; ADB n’est pas installé/disponible dans cette session.

Ne pas avancer vers la Phase 08 avant validation explicite de ce correctif Phase 06. Aucun changement natif ou métier.

## Phase 08 — clôture technique en cours

- **Réalisé :** planning récurrent jour par jour, tri des heures numériques, suppression des statuts `en cours/terminé/prochain` inférés; détail BottomSheet sans date fictive; carte de profil partagée; statistiques/calendrier assiduité sélectionnable, filtres et distinction justifiée/non justifiée; transport isolé, protégé et réessayable; flag Notes désactivé.
- **Tests passés :** TypeScript, 24 assertions scolaires (dont gardes transport et feature flag), Auth 14, Navigation 25, Home 22, `expo install --check` et `git diff --check`.
- **En cours :** `expo-doctor` et exports JavaScript Android/iOS.
- **Terrain restant :** rendu petits/standards/grands écrans, Light/Dark, FR/EN, TalkBack/VoiceOver, navigation Retour Android, API de démonstration et changement de profil.
- **Limites API :** emploi du temps récurrent sans dates/annulations/vacances/fuseau; assiduité sans nombre de cours attendus; ne pas calculer de taux.
- **Dépendance suivante :** attendre la validation explicite de Phase 08 avant de commencer Phase 09 — Finance et paiements.

### Résultats clôture technique Phase 08

Exports JS Android et iOS réussis (1015 modules par plateforme). TypeScript, tests Auth 14, Navigation 25, Home 22, School 24, dépendances Expo et diff check réussis. Expo Doctor : 16/18 avec deux problèmes de configuration natifs préexistants hors périmètre. La validation terrain reste ouverte; Phase 09 n’est pas commencée.

## Phase 08.1 — Corrections et consolidation de Vie scolaire

**État :** implémentation en vérification technique. Aucun travail Phase 09 ne commence avant validation explicite.

- Garder le dernier résultat valide pendant les rechargements et erreurs de même portée; isoler planning, assiduité et transport par utilisateur, établissement, année et profil pertinent.
- Réinitialiser les résultats seulement lorsque leur portée change et éviter d’afficher les données d’un autre élève/mois.
- Rejeter les dates impossibles; n’afficher les durées agrégées que si les horaires sont valides et sans chevauchement.
- Interpréter uniquement les statuts API exacts `present`, `absent`, `late`; préserver le statut inconnu et distinguer justification vraie, fausse ou inconnue.
- Garder le BottomSheet scrollable, compatible retour Android, Safe Area, changement de profil et réduction des animations.
- Vérifications restantes : tests complets, exports Android/iOS, Expo Doctor, puis consignation des limites de validation appareil/API.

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

- Recherche locale accent-insensible sur les messages déjà reçus; affichage explicite de cette limite; tri chronologique fondé sur les timestamps réels; dates invalides signalées comme indisponibles.
- Les filtres Tous/Non lus utilisent l’API existante. Le changement de filtre garde la liste précédente tant que la réponse n’a pas réussi; erreurs et actualisation conservent le contenu existant; pagination affiche un état de chargement distinct.
- `unread_count` reste le compteur officiel serveur, partagé dans Inbox, Header, Menu et BottomNavigation. Le badge masque zéro et applique le format commun jusqu’à `99+`.
- Les actions depuis notification locale contrôlent le profil, la destination et l’appartenance de l’établissement. Permissions sans répétition; refus sans effet sur les messages.
- **API conservée :** `GET /schools/{schoolId}/messages` avec pagination et paramètre `unread=1`. Aucun contrat modifié; absence constatée d’API mark-read, notifications persistantes, enregistrement de token push, pièce jointe ou réponse.
- **Contrôles :** `test:messages` (32), typecheck, tests Auth/Navigation/Home/School/Finance, Expo install-check et export JS Android/iOS réussis. Revue visuelle réelle des deux thèmes/langues et validation API sur appareil restent ouvertes.
- **Prochaine étape :** attendre la validation terrain/Phase 10 explicite avant de commencer la Phase 11.

## Phase 11 — Profil et Account (2026-12-11)

- Le Profil réutilise `UserProfileCard` pour garder l’identité exacte du Menu. Les informations personnelles n’ajoutent que le type de compte résolu par le service central et l’e-mail API quand il existe. Le téléphone n’est pas disponible dans `UserProfile`; les informations identifiant/établissement restent masquées du panneau et ne dupliquent pas la carte.
- La section `Account` contient strictement deux actions : `Privacy Policy` et `Log out`. Les paramètres thème/langue restent dans le Menu. Le formulaire sécurisé de changement de mot de passe est conservé en dehors de Account.
- Privacy Policy utilise la source unique `getConfiguredLegalUrl('privacyPolicy')`, validée par `getValidLegalUrl` (HTTPS); URL absente/invalide rend la ligne non interactive. La même configuration `app.json` sert au footer Login.
- `AppFooter` fournit la version dynamique `Application.nativeApplicationVersion`, avec fallback `Constants.expoConfig?.version`, puis `CampusFlow` seul.
- `logout` invalide la génération/session locale, efface SecureStore et les données en mémoire, réinitialise les routes; la révocation `/auth/logout` reste non bloquante hors réseau. Les préférences AsyncStorage thème/langue ne sont pas supprimées.
- TypeScript, Profile (27), Messages (33), Finance (16), School, Home (22), Auth (14), Navigation (25), thème (11), exports Android/iOS passés. Les validations appareil et API réelle demeurent ouvertes.
## Phase 12 — États d’interface, Skeletons et animations (2026-12-11)

- Fait : Shimmer partagé et thémé (1 600 ms), arrêt en arrière-plan, sans Skeleton ou avec Reduce Motion; hook système central; boutons, tabs et cartes animées réduisent les mouvements.
- Fait : erreurs génériques, accès refusé 403, offline seulement sur confirmation; bouton retry expose busy; EmptyState avec actions facultatives et couleurs Light/Dark.
- Fait : Skeletons propres aux écrans et données conservées en actualisation; aucun chargement global, délai, API ou stockage ajouté.
- Vérifié : TypeScript; feedback 33, Messages 33, Profile 27, Finance 16, School, Home 22, Auth 14, Navigation 25, thème 11; Expo install-check et diff check.
- Expo Doctor : 16/18; deux anomalies de configuration déjà recensées. Pas de fichier natif modifié.
- Reste : exports JavaScript Expo android/iOS à exécuter; revue appareil, lecteur d’écran, API réelle et grandes tailles de texte restent ouvertes (adb et simulateur iOS absents).
- Aucun commit, push, build natif, publication ou Phase 13.
Correction de suivi : les exports JavaScript Expo Android et iOS sont maintenant réussis (1 020 modules chacun). La Phase 12 reste ouverte uniquement pour les validations terrain et accessibilité; aucun build natif.

## Phase 13 — Performance, API et sécurité (11 décembre 2026)

- **État :** code API et garde session vérifiés; rapports en cours de synchronisation; pas de validation production.
- **Corrections :** le client XHR centralise timeout 25 s, erreurs de timeout/réseau/annulation, AbortSignal et nettoyage. Les lectures déclenchées par un effet sont annulées quand leur scope change; les gardes existants empêchent aussi l’application de réponses tardives.
- **Sécurité :** garde HTTPS également vérifié avant restauration de session; stockage/token/logs audités. Aucun mot de passe persistant ni log sensible constaté.
- **Décisions :** pas de cache métier, déduplication générale, retry automatique, refactor de MobileApp ou changement de liste sans preuve mesurée; contrat API, règles métier, navigation et UI inchangés.
- **Mesures :** export JS Android 3 137 636 octets et iOS 3 125 132 (1 021 modules chacun), contre respectivement 3 133 541 et 3 121 028 au dernier export Phase 12. Différence liée au code d’annulation/tests URL; aucune amélioration de taille revendiquée. Temps de démarrage, mémoire, FPS et réseau réel non mesurés (`adb` absent).
- **Alertes :** `npm audit --omit=dev` rapporte 1 critique, 3 élevées et 22 modérées; pas de correctif automatique car certaines suggestions rétrogradent Expo vers SDK 52 ou imposent une mise à jour majeure. `android/app/build.gradle` a un `release` local signé avec la clé debug. Expo Doctor 16/18 conserve deux anomalies de configuration hors périmètre.
- **P0 restants :** essais d’autorisation et d’isolation tenant/élève sur backend de test; confirmer la signature réelle de l’AAB EAS/Play. Protocole dans `docs/SECURITY_AUDIT.md`.
- **Vérifications code :** TypeScript; API client 11 assertions; tests School, Messages, Auth; exports Android/iOS. Tests globaux et diff docs à terminer.
- **Fichiers code :** `src/services/http/apiClient.ts`, `src/features/school/services/schoolApi.ts`, `src/app/MobileApp.tsx`, `src/shared/utils/errors.ts`, `src/i18n/translations/en.ts`, `src/services/http/verify-api-client.cjs`, `src/features/school/verify-messages.cjs`, `package.json`.
- **Prochaine étape :** terminer les vérifications de non-régression, synchroniser les rapports d’audit, puis soumettre Phase 13 à validation avant Phase 14.


## Phase 16.3 — intégration mobile Exercices et devoirs

État au 13 décembre 2026 : module intégré sous Vie scolaire, routes protégées et sans nouvel onglet. Liste/détail appellent les endpoints validés via le client partagé. Flags : activable en développement/recette, désactivé en production; écriture désactivée par défaut. Typecheck et 59 assertions dédiées passent. Toutes les suites, Expo install check, exports JavaScript Android/iOS et Git checks sont passés; Expo Doctor 16/18 (deux alertes de configuration existantes documentées). Recette authentifiée et tests appareil non exécutés. Phase 16.4 en cours après validation explicite. La synthèse Home/School est maintenant partagée; rapport de validation : docs/HOMEWORK_FINAL_VALIDATION.md.


## Phase 16.4 — état final technique

Implémentation locale terminée. npm run typecheck, toutes les suites, npx expo install --check, exports JavaScript Android/iOS et contrôles Git ont réussi. npx expo-doctor conserve 16/18 (champ android.usesCleartextTraffic invalide dans le schéma et propriétés natives non synchronisées en CNG); ces configurations n’ont pas été modifiées. NO GO recette complète sans appareil et API authentifiée; NO GO production. Voir docs/HOMEWORK_FINAL_VALIDATION.md. Aucune Phase 15 ni activation production n’a été commencée.

## Consolidation finale de préparation — 14 décembre 2026

État actualisé après Phases 14–16.4 : implémentation et vérifications statiques locales consolidées; Phase 15 reste ouverte et les validations d’appareil/API authentifiée/store demeurent un prérequis distinct. Voir `docs/FINAL_PROJECT_STATUS.md`, `docs/PRODUCTION_READINESS_REPORT.md` et `docs/RECETTE_FONCTIONNELLE.md`. Aucune Phase 17–21 démarrée. Verdict : NO GO recette complète / Android / iOS / production jusqu’à levée des P0/P1 listés.

## Phase 15.1 — Configuration native et signature Android (14 décembre 2026)

Configuration Gradle corrigée pour que seule la variante debug utilise la signature debug; la release exige une config de distribution dédiée qui peut être injectée par EAS. Profils EAS et version source distante vérifiés sans build ni modification credential. Alerte Expo Doctor expliquée par le mode Android natif / iOS CNG; pas de prebuild. Manifeste main cleartext false et overlays debug isolés. Tests TypeScript, suites, expo install-check et exports JS passés. Android SDK local absent, donc manifest merge et validation de signature échouent avant test; aucun AAB trouvé. P0 certificat toujours ouvert. La Phase 15.1 est achevée pour les corrections locales; étape de preuve native/artifact demeure bloquée. Phases 15.2–15.6 non démarrées.

## Phase 15.2 — sécurité backend et isolation

État : validations locales terminées, validation du serveur cible suspendue. Inventaire 18 routes, 16 tests API ciblés/314 assertions réussis avec SQLite mémoire; suite Laravel 162 réussis et 29 échecs identiques à la baseline Phase 16.2. Typecheck et 13 suites mobile réussis. Les rapports sont `docs/API_SECURITY_TEST_MATRIX.md` côté mobile et `C:\xampp\htdocs\manahij-school\docs\MOBILE_API_SECURITY_VALIDATION.md` côté backend. P0 restant : API de préproduction authentifiée et preuve d’absence de fuite sur les données hébergées; MySQL concurrent non disponible. P1 : confirmer si les endpoints staff autorisés par permission doivent rester appelables par des utilisateurs du client mobile. Production reste NO GO; aucun changement roles/API, commit, push, build ou déploiement. Étape suivante après mise à disposition d’une recette isolée : exécuter les scénarios API-15.2 du rapport; Phase 15.3 non commencée.

## Phase 15.3 — Dépendances (14 décembre 2026)
- ✅ Correctif compatible essayé et validé : PostCSS 8.5.23, mêmes tests et exports Android/iOS réussis.
- ⚠️ Reste npm audit : 0 critique, 2 hauts, 21 modérés. `image-size` et `tar` sont verrouillés par des plages des versions Metro/Expo CLI actuelles; pas de force/migration majeure.
- ⚠️ Expo Doctor 17/18 : propriétés de configuration potentiellement non synchronisées avec android/ios; investigation native à part.
- ⏳ Phase non suffisante pour déclarer la production prête; conserver P0 signature AAB / isolation backend et P1 permissions serveur ouverts.
- Rapport et plan : `docs/DEPENDENCY_SECURITY_REPORT.md`, `docs/DEPENDENCY_UPGRADE_PLAN.md`. Aucun build natif, commit, push ou publication.

## Phase 15.4 — recette fonctionnelle (14 décembre 2026)

- ✅ Environnements recensés et contrôles locaux relancés (TypeScript, 13 suites mobiles, PHPUnit SQLite mémoire, Expo install/export, contrastes/i18n).
- 🧪 Recette terrain : 137 scénarios × 2 plateformes, tous BLOCKED; aucun appareil/AVD Android, aucun Xcode/iOS, pas d’API/auth de recette.
- ⚠️ Ancien APK release signé Android Debug; ne constitue pas un build distribution. AAB absent. Aucun build EAS ou test production lancé.
- ⏳ Attendre device(s), backend de recette, comptes fictifs, données de test et AAB signé avant de reprendre; production NO GO.
- Rapports `MOBILE_FUNCTIONAL_ACCEPTANCE_REPORT.md`, `MOBILE_ACCEPTANCE_TEST_MATRIX.md`, `MOBILE_DEFECT_REGISTER.md`. Phase 15.5 interdite avant validation.

## Phase 15.4.0 — harmonisation de marque verte (14 décembre 2026)

- Tokens, composants partagés, surfaces Light/Dark, gradients d’action, Header, Login, onboarding, navigation et couleurs natives harmonisés sur le favicon local vert. Bleu conservé pour les fonctions informatives et certains modules métier; rouge/orange restent sémantiques.
- Icônes Expo/Android, splash Dark/Light, wordmark et illustrations onboarding mis à jour. `expo-splash-screen` ajouté selon la compatibilité SDK 54.
- Contraste calculé depuis les tokens et asserté avec `test:contrast`; détail dans `docs/BRAND_HARMONIZATION_REPORT.md`. Inventaire et références dans `docs/BRAND_ASSETS_INVENTORY.md`.
- Aucune logique métier/API/permission/feature flag, aucun ID/version natif, aucun backend touché. Pas de prebuild, build cloud, commit, push ou déploiement.
- État terrain : aucun ADB/device connecté; captures Light/Dark et rendu natif restent à exécuter. Phase 15.4 mise en pause jusqu’à validation utilisateur de cette identité.

## Phase 15.4 — état actualisé au 14 décembre 2026

Recette Android partielle via Expo Go (onboarding + login Light/Dark, captures réelles); APK debug construit et installé mais chargement Metro échoué. Suites automatisées (13), TypeScript, exports JS Android/iOS réussis. iOS, modules authentifiés et scénarios métier bloqués par absence de Mac/Xcode, API de recette et comptes fictifs. Expo Doctor 17/18 : stratégie CNG à décider, aucun prebuild/destructif. La Phase 15.5 reste NO GO. Aucun EAS/build release/commit/push/déploiement.

## Nettoyage final mobile — 14 décembre 2026

L’audit de référence a confirmé 232 fichiers suivis et 121 fichiers sous src/. La suppression de 17 icônes Android obsolètes et de 8 modules sans consommateur laisse 206 fichiers suivis, 113 sous src/, sans retirer d’assets de marque ou de dépendances. Les exports JS Android/iOS diminuent d’environ 4,8 Ko chacun; rapports comparatifs et commandes dans `docs/PROJECT_CLEANUP_REPORT.md`.

Contrôles après nettoyage : TypeScript réussi; 13 suites réussies; Expo install check réussi; exports Android/iOS réussis. Expo Doctor 17/18 et 23 avis npm restent suivis comme risques ouverts; aucune validation native/App Store/Play Store supplémentaire n’est revendiquée. Aucun commit, push, build EAS ou déploiement.
## Finalisation de release — 15 décembre 2026

Les preuves techniques, limites d’environnement, risques ouverts et actions nécessaires sont consignés dans docs/FINAL_RELEASE_REPORT.md et docs/LAUNCH_CHECKLIST.md. Décision actuelle NO GO Android/iOS. Aucune publication, build EAS ou modification métier n’a été effectuée.
