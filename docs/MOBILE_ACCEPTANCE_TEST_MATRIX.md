# CampusFlow — Matrice de tests d’acceptation mobile (Phase 15.4)

**Date :** 14 décembre 2026. **Statuts :** PASS / FAIL / BLOCKED / NOT RUN / N/A. Un PASS exige une exécution et une preuve au niveau indiqué.

## Scénarios manuels prévus

Les plages définissent 137 scénarios uniques, chacun à exécuter sur Android et iOS (**274 exécutions plateforme**). Aucun ne peut recevoir PASS à partir d’un test TypeScript ou d’un export Metro. Le statut de toutes les exécutions device est **BLOCKED** : ADB ne voit aucun appareil, aucun AVD n’est configuré; l’hôte est Windows et n’a ni Xcode ni simulateur iOS. Les parcours nécessitant données serveur sont aussi bloqués faute d’API de recette.

| ID | Nb | Scénarios couverts | Profil / contexte | Android | iOS | Preuve actuelle |
|---|---:|---|---|---|---|---|
| AUTH-01–10 | 10 | Connexion valide/invalide; champs requis; visibilité mot de passe; double soumission; erreur réseau/timeout; compte inactif; restauration/expiration session; déconnexion; persistance thème/langue | Parent et Élève | BLOCKED | BLOCKED | Auth automatisée 14 assertions + backend SQLite; pas device/API |
| PROF-01–06 | 6 | Parent 1 enfant; parent multi-enfants; parent sans enfant; élève inscription valide; élève sans inscription; plusieurs établissements/années | Parent/Élève | BLOCKED | BLOCKED | Logique locale partiellement automatisée; aucune donnée recette |
| HOME-01–08 | 8 | Identité/école/année; profil scolaire; planning; devoirs (flag autorisé); assiduité; finances; messages récents; erreurs/skeleton/retry et absence de donnée périmée | Parent/Élève | BLOCKED | BLOCKED | Home 25 assertions et Homework 81 assertions; UI serveur non jouée |
| SCHOOL-01–05 | 5 | Rubriques autorisées; routes vie scolaire; transport selon permission; devoirs selon flag; notes désactivées | Parent/Élève | BLOCKED | BLOCKED | School/navigation automatisés; aucune session |
| TIME-01–07 | 7 | Jour; ordre/horaire/matière/salle; détail; jour vide; erreur/retry; actualisation/changement profil | Parent/Élève | BLOCKED | BLOCKED | Tests statiques/localisés seulement |
| ATT-01–08 | 8 | Présence; absence justifiée/non justifiée; retard; statut inconnu; calendrier/mois; compteurs; état vide/erreur; changement profil | Parent/Élève | BLOCKED | BLOCKED | Tests school locaux; aucun jeu de données API |
| HW-01–12 | 12 | Synthèse Home; compteurs; deux échéances; Voir tout; pagination/filtres; matières partielles; consignes/dates; 3 statuts; détail/retour état; changement enfant; lecture sans écriture; écritures/validation/commentaire/double submit/erreur si recette les autorise | Parent/Élève | BLOCKED | BLOCKED | Homework 81 assertions; production flags off; aucun test d’écriture |
| PAY-01–07 | 7 | Mois/statuts; échéances/futur/retard; montants et prestations; historique/filters; transport/cantine disponibles; changement enfant; absence de PDF/inférence facture | Parent | BLOCKED | BLOCKED | Finance 16 assertions locales; pas API/device |
| BUS-01–04 | 4 | Autorisation; élève sans transport; infos réellement fournies; erreur/skeleton/retry/profil | Parent/Élève | BLOCKED | BLOCKED | Pas API de recette |
| MSG-01–08 | 8 | Liste/recherche/non-lus; pagination/dates; unread_count et badge; synchronisation home/header/nav; établissement; erreurs/retry; notifications existantes sans action simulée | Parent/Élève | BLOCKED | BLOCKED | Messages 33 assertions locales |
| ACCOUNT-01–06 | 6 | Infos/type compte/e-mail; thème; langue; politique publique; déconnexion confirmation; version dynamique | Parent/Élève | BLOCKED | BLOCKED | Profile 27 assertions; affichage non capturé |
| NAV-01–06 | 6 | BottomNavigation; header/menu; routes autorisées/interdites; retour Android/iOS; conservation filtre/scroll; profil en navigation/déconnexion | Parent/Élève | BLOCKED | BLOCKED | Navigation 25 assertions; pas de device |
| THEME-01–08 | 8 | Light/Dark sur Login et écrans; surfaces/icônes/champs/skeletons; erreurs/empty; modal/bottom sheet; status/nav bars; changement immédiat; persistance redémarrage | Tous | BLOCKED | BLOCKED | Tokens/contrastes testés, rendu terrain non testé |
| I18N-01–06 | 6 | FR puis EN; erreurs; dates/montants/pluriels; actions; filtres/nav; textes longs et contenu serveur inchangé | Tous | BLOCKED | BLOCKED | test:i18n passe; aucune recette linguistique sur appareil |
| RESP-01–06 | 6 | 320×568; 360×640; 390×844; 430×932; 768×1024; 1024×1366 | Tous | BLOCKED | BLOCKED | Matrice statique existante; dimensions non ém ulées |
| A11Y-01–06 | 6 | Labels/rôles/ordre; états sélectionnés; cibles tactiles; contraste sans couleur; taille texte; Reduce Motion + lecteur d’écran | Tous | BLOCKED | BLOCKED | test:contrast passe; TalkBack/VoiceOver non exécutés |
| ERR-01–08 | 8 | Offline; timeout; 401; 403; 404; 500; réponse tardive/contexte changé; déconnexion/background/reprise | Tous | BLOCKED | BLOCKED | API client couvre timeout/abort/stale/success/HTTP errors; pas injection runtime |
| PERF-01–04 | 4 | Démarrage; accueil; scroll/transitions; mémoire/requêtes/changements répétés | Tous | BLOCKED | BLOCKED | Aucune mesure appareil; bundle n’est pas métrique perf |
| CAP-01–12 | 12 | Login, Home, enfants, vie scolaire, planning, assiduité, devoirs, détail devoir, paiement, messages, profil, menu; Light/Dark et FR/EN | Tous | BLOCKED | BLOCKED | Aucune capture réelle |
| **TOTAL** | **137** | **Scénarios uniques × 2 plateformes = 274 exécutions** |  | **0 PASS / 137 BLOCKED** | **0 PASS / 137 BLOCKED** | **0 FAIL produit; 0 NOT RUN (bloqués explicitement)** |

> Les validations d’API de recette sont séparées de ces 274 exécutions et restent BLOCKED. Les tests de code backend sur SQLite en mémoire sont une preuve automatisée locale distincte.

## Vérifications automatisées (hors total manuel)

| Contrôle | Statut | Résultat |
|---|---|---|
| TypeScript | PASS | `npm run typecheck` |
| Scripts mobiles | PASS | 13 suites `test:*`, incluant Homework (81 assertions), contrast et i18n |
| Laravel MobileApi local | PASS | PHPUnit 16 tests / 314 assertions avec `sqlite :memory:`; pas de MySQL/API externe |
| Expo install check | PASS | Dépendances déclarées à jour |
| Expo Doctor | BLOCKED/avertissement | 17/18; écart app.json/dossiers natifs existant |
| Expo export Android | PASS | 1 027 modules, 3 186 416 octets de bundle Hermes |
| Expo export iOS | PASS | 1 027 modules, 3 173 959 octets de bundle Hermes |
| Git diff (non staged) | PASS | `git diff --check` |
| Git diff staged | FAIL préexistant | 5 lignes avec espaces finaux dans 4 documents staged; index laissé intact |
| Appareil Android | BLOCKED | ADB vide, pas d’AVD |
| Appareil iOS | BLOCKED | Windows sans Xcode/simulateur/device |
| API authentifiée recette | BLOCKED | URL mobile configurée sur production; aucun host recette |

## Témoin de sécurité de configuration

En lecture seule : `MOBILE_FEATURES.grades=false`; devoirs autorisés en development/preview seulement selon environnement; `EXPO_PUBLIC_HOMEWORK_ENABLED=false` en production; `EXPO_PUBLIC_HOMEWORK_PROGRESS_ENABLED=false`. Valeurs non modifiées. Aucun test d’écriture en production.

## Résultats d’exécution partielle — 14 décembre 2026

Les statuts de la matrice ci-dessus décrivent les familles complètes de scénarios : aucun groupe n’est considéré entièrement passé. En complément, les cas manuels isolés ci-dessous ont été exécutés sur l’AVD `campusflow` via Expo Go. Cela ne valide pas l’APK de release ni les autres cas du groupe.

| Cas isolé | Résultat | Appareil / build | Preuve |
|---|---|---|---|
| Splash natif Light de la build debug installée | PASS visuel partiel | AVD Android 17/API 37, avant chargement JS | `docs/screenshots/phase-15.4/android-emulator-launch.png` |
| Démarrer Expo Go et afficher l’étape 1 de l’onboarding en Light | PASS | Android 17/API 37, 1080×2400, Expo Go | `docs/screenshots/phase-15.4/android-onboarding-light.png` |
| Appuyer sur Ignorer et afficher Login en Light | PASS | Même AVD, Expo Go | `docs/screenshots/phase-15.4/android-login-light.png` |
| Afficher Login en Dark après activation du mode nuit système | PASS visuel partiel | Même AVD, Expo Go; barre système à confirmer sur natif | `docs/screenshots/phase-15.4/android-login-dark.png` |
| Compiler APK debug Android | PASS compilation | Gradle local; APK installé | Pas une preuve de lancement UI : bundle Metro inaccessible |
| Lancer l’APK debug et charger son bundle dev-client | BLOCKED | AVD indisponible au second essai; hôte Metro LAN non joignable | Voir rapport fonctionnel |
| Scénarios iOS / autres écrans authentifiés / profils | BLOCKED | Pas de Mac/Xcode ni API/compte de recette | Voir bloqueurs ci-dessous |

Toutes les autres lignes de la matrice restent **BLOCKED ou non exécutées**. En particulier : aucun login, aucun test de compte Parent/Élève, aucun test d’API, aucun test Homework/progression/notes en production. Les exports JS Android/iOS et tests automatisés ne font pas passer les cases appareil.
