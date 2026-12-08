# Plan d’action — application mobile Manahij

**Emplacement :** `C:\NDev\Projets\reactnative\manahij-app`
**Technologie :** Expo + React Native + TypeScript  
**Avancement estimé : 88 %** — parcours natifs branchés sur les API v1, écrans métier séparés, session sécurisée et alertes locales pour les nouveaux messages pendant l’utilisation ; push en arrière-plan à raccorder au serveur. Le dossier de paiement mobile présente maintenant le suivi par mois et l’historique; les actions et le service de reçus PDF ont été retirés de l’application.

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
