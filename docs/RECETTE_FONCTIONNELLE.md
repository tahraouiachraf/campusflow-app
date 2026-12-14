# CampusFlow — matrice de recette fonctionnelle

**Statut : à exécuter sur une préproduction autorisée.** Aucun des tests décrits ici ne doit être lancé sur la production avec des données réelles. Conserver des preuves sans mot de passe, token, nom d’élève ou donnée financière identifiante.

## Préconditions / environnement

- Backend Laravel et base de recette isolés de la production; endpoints HTTPS.
- Comptes dédiés Parent A avec 0 enfant, Parent B avec 1 enfant, Parent C avec plusieurs enfants, Élève D, comptes non autorisés/expirés.
- Établissements A et B avec enregistrements de test distincts; année scolaire active et données synthétiques (emploi du temps, présence, devoirs, paiements/messages).
- Android physique (version OS notée) et iPhone/TestFlight (version iOS notée); builds et commit notés.
- Vérifier les flags de chaque environnement avant login : grades off; Homework selon la configuration approuvée; écriture off hors recette explicitement autorisée.

## Cas de test

| ID | Parcours / action | Résultat attendu | Preuve / statut |
|---|---|---|---|
| AUTH-01 | Login identifiants corrects parent et élève | Session créée; rôle, école et profil cohérents; aucun secret visible dans logs/UI | À exécuter |
| AUTH-02 | Mauvais identifiants, compte inactif, timeout, 500, 401 expiré | Message traduit selon FR/EN; session propre; action de reprise pertinente | À exécuter |
| PROF-01 | Parent sans enfant | Empty state explicatif et action de contact si disponible; aucune requête avec ID absent | À exécuter |
| PROF-02 | Parent avec un enfant | Enfant auto-sélectionné; aucun picker/sheet inutile; données du bon élève | À exécuter |
| PROF-03 | Parent avec plusieurs enfants | Sélection conservée entre Home, notes/assiduité, planning, finances et devoirs; actualisation correcte au changement | À exécuter |
| PROF-04 | Login élève | Son dossier s’affiche comme profil propre; aucun message « aucun enfant lié » ni accès parent trompeur | À exécuter |
| NAV-01 | Home → Menu → sous-page → retour | Onglet BottomNavigation suit la destination réelle; état/scroll préservés lorsque promis | À exécuter |
| SCH-01 | Planning et filtres/périodes | Seuls cours/événements serveur; changement scope annule/ignore les anciennes réponses | À exécuter |
| SCH-02 | Présences, retards et détail | Statut/dates proviennent du serveur; aucun événement synthétique | À exécuter |
| HW-01 | Liste devoirs, matière, date, pagination, état vide | Scope école/année/inscription validé; états loading/empty/error distincts | À exécuter |
| HW-02 | Détail puis retour depuis Home et liste | Origine préservée; filtres/scroll conservés; pas de double appel inutile | À exécuter |
| HW-03 | Suivi fait/non fait et commentaire en recette autorisée | Droit issu du serveur + feature flag; commentaire conservé/effacé selon action; prévention double soumission | À exécuter |
| API-01 | Appeler un ID d’école/élève/message d’un autre établissement | Refus sans fuite de contenu, total, nom ou métadonnée | À exécuter — P0 |
| API-02 | Sans token, token expiré, rôle sans droit, année/inscription hors scope | 401/403/404 conforme; aucune donnée inattendue | À exécuter — P0 |
| FIN-01 | Synthèse, mensualités, détail et historique | Montants/statuts serveur exacts; aucune facture ou paiement réattribué localement | À exécuter |
| MSG-01 | Inbox, non lus, pagination et notification | Compteur cohérent; permission refusée ne bloque pas l’inbox; deeplink limité à l’école autorisée | À exécuter |
| UI-01 | Light/Dark × FR/EN × parent/élève | Textes, couleurs, contrastes et états sans mélange de langue | À exécuter |
| UI-02 | Petit écran, grande police, clavier, rotation prise en charge | Pas de troncature/débordement; CTA atteignable; Safe Areas correctes | À exécuter |
| A11Y-01 | TalkBack/VoiceOver, Reduce Motion, focus clavier | Ordre/labels accessibles, actions nommées, animations réduites | À exécuter |
| SYS-01 | Notifications, arrière-plan/reprise, liens légaux, assistance | Permissions justifiées; reprise sûre; URLs réelles et réponse web accessible | À exécuter |
| STORE-01 | AAB signé, bundle id, version/build, permissions et certificat | Artefact validé et certificat cohérent avec Play App Signing | À exécuter — P0 |

## Exécution et clôture

Pour chaque cas, enregistrer : ID, date, build/version, environnement, appareil/OS, rôle de compte pseudonymisé, résultat, capture expurgée, ticket lié et nom du validateur. Ne pas inclure d’identifiant/mot de passe/tokens ni de données personnelles. Une suite automatisée locale ne coche pas ce tableau.

## Sortie recette

- **GO recette :** tous les cas P0 et parcours métier prioritaires réussis sur Android et iOS; anomalies restantes acceptées.
- **NO GO :** fuite inter-établissement, compte/profil erroné, montant faux, écriture sans autorisation, crash/bloquage, ou certificat/version incohérents.
- **Production :** décision distincte selon `docs/PRODUCTION_READINESS_REPORT.md`; ce document seul n’autorise aucune publication.

## Phase 15.2 — résultats locaux (14 décembre 2026)

| ID | Résultat code local | Statut recette API/device |
|---|---|---|
| API-01 / API-02 | Tests backend synthétiques passent sur les routes élève, finance, assiduité, notes, messages, planning, transport et Homework; parent ne voit pas l’inscription du sibling ni les données de l’école étrangère. Session et 429 testés. | **À exécuter en préproduction autorisée** avec deux écoles et comptes fictifs. Production non sondée; P0 reste ouvert. |
| HW-01 à HW-03 | Couverture backend Phase 16.2 réutilisée; mobile Homework garde scope, annulation et écritures désactivées selon configuration actuelle. | Pas de session authentifiée sur API hébergée ni d’écriture en recette. |
| PROF-02 à PROF-04 | Données étiquetées par utilisateur/école/année/inscription et réponses obsolètes annulées/ignorées par le client. | Parent multi-enfants et compte élève à valider sur appareil/API dédiés. |
| AUTH-02 | Compte inactif refusé; token absent/expiré/révoqué/stale couvert par tests backend; limite login 429 validée localement. | Réponse HTTP de l’hôte réel non vérifiée. |

Les tests automatisés locaux ne cochent pas les cas terrain ci-dessus et ne remplacent pas la validation d’un backend de recette.

## Phase 15.4 — recette fonctionnelle mobile (14 décembre 2026)

**Résultat : recette terrain BLOCKED, production NO GO.** Inventaire : Android SDK 36/36.1 et Android Studio présents, mais ADB ne voit aucun appareil et aucun AVD n’est créé. Windows ne fournit ni Xcode/`xcrun`, ni simulateur ou device iOS. L’URL configurée pour le mobile est l’API de production `campusflow.ma`; aucun endpoint de recette authentifiée ni comptes fictifs n’a été fourni, donc aucun trafic de recette/production n’a été généré. Le backend local utilise MySQL `manahij_school` dans son `.env`; seuls les tests PHPUnit explicitement forcés par `phpunit.xml` sur SQLite `:memory:` ont été lancés.

La matrice compte 137 scénarios uniques, soit 274 exécutions Android/iOS : 0 PASS manuel, 0 FAIL, 274 BLOCKED, 0 NOT RUN (le blocage est explicitement enregistré). Exports JS Android/iOS réussis; aucune capture réelle. Un ancien APK `release` (7 déc., code 1, version 0.1.0) est signé `Android Debug` et ne valide pas le build Play. Détails : `docs/MOBILE_FUNCTIONAL_ACCEPTANCE_REPORT.md`, `docs/MOBILE_ACCEPTANCE_TEST_MATRIX.md`, `docs/MOBILE_DEFECT_REGISTER.md`.

## Phase 15.4.0 — harmonisation de marque verte (14 décembre 2026)

- Tokens, composants partagés, surfaces Light/Dark, gradients d’action, Header, Login, onboarding, navigation et couleurs natives harmonisés sur le favicon local vert. Bleu conservé pour les fonctions informatives et certains modules métier; rouge/orange restent sémantiques.
- Icônes Expo/Android, splash Dark/Light, wordmark et illustrations onboarding mis à jour. `expo-splash-screen` ajouté selon la compatibilité SDK 54.
- Contraste calculé depuis les tokens et asserté avec `test:contrast`; détail dans `docs/BRAND_HARMONIZATION_REPORT.md`. Inventaire et références dans `docs/BRAND_ASSETS_INVENTORY.md`.
- Aucune logique métier/API/permission/feature flag, aucun ID/version natif, aucun backend touché. Pas de prebuild, build cloud, commit, push ou déploiement.
- État terrain : aucun ADB/device connecté; captures Light/Dark et rendu natif restent à exécuter. Phase 15.4 mise en pause jusqu’à validation utilisateur de cette identité.

## Exécution observée — Phase 15.4, 14 décembre 2026

Complément à la matrice prévue : AVD `campusflow` Android 17/API 37, Expo Go : onboarding Light, action Ignorer vers Login Light, puis Login Dark testés visuellement et capturés dans `docs/screenshots/phase-15.4/`. Ce sont les seuls scénarios manuels réussis; aucune API ni compte n’a été utilisé. APK debug compile/installe mais l’accès Metro échoue. Les cas métier, iOS, accessibilité lecteur d’écran, erreur réseau, multi-profils, tailles texte/tablette et mesures de performance restent à exécuter sur environnements adaptés. L’API de production n’a pas été sollicitée.


## Vérification globale du 14 décembre 2026

La validation statique et technique passe, mais la recette visuelle et responsive reste bloquée faute d’ADB/appareil dans la session. Résultats, écrans, limites et matrices : [GLOBAL_SCREENS_VALIDATION_REPORT.md](GLOBAL_SCREENS_VALIDATION_REPORT.md). Aucun parcours E2E sur appareil n’est revendiqué.
