# Phase 13 — Audit sécurité mobile

Date : 11 décembre 2026. Audit statique du dépôt mobile. Aucun test intrusif, accès de production, donnée réelle ou contrôle du backend Laravel n’a été effectué.

## Résumé par priorité

| ID | Priorité | Constat | Action / statut |
|---|---:|---|---|
| SEC-13-01 | P0 | L’isolation école/élève et les autorisations doivent être appliquées par Laravel; un client mobile ne peut pas garantir qu’un autre dossier ne sera jamais retourné. | Protocole backend ci-dessous; validation API autorisée sur environnement de test reste obligatoire. P0 ouvert. |
| SEC-13-02 | P0 | `android/app/build.gradle` configure le build `release` local avec la clé `debug`. | Aucun changement de signature/natif dans cette phase. Vérifier les détails de la signature du build de production EAS/AAB et remplacer le release local avant toute distribution hors Play App Signing. P0 ouvert. |
| SEC-13-03 | P1 | L’audit npm actuel signale 26 avis dans l’arbre des dépendances : 1 critique, 3 élevés, 22 modérés. L’arbre contient Expo CLI/Metro et outils de build. | Pas de `npm audit fix` automatique : les propositions affichées incluent une rétrogradation Expo vers SDK 52 ou une mise à jour majeure de React Native, incompatibles avec le SDK 54 sans migration testée. Établir des mises à jour ciblées compatibles et rerun l’audit. |
| SEC-13-04 | P1 | La restauration de session pouvait envoyer le bearer token vers une ancienne adresse enregistrée en HTTP, car le garde HTTPS était surtout appliqué à la connexion interactive. | Corrigé et testé : `serverUrlRules.ts` valide avant restauration et supprime la session SecureStore si l’origine enregistrée n’est pas admise. En production seul HTTPS; HTTP seulement en développement, comme auparavant pour les URL saisies. |
| SEC-13-05 | P2 | Les préférences et l’adresse serveur sont stockées dans AsyncStorage; session `{serverUrl, token}` dans SecureStore. | Politique documentée ci-dessous. Aucun mot de passe persisté; données API métier non mises en cache localement. |
| SEC-13-06 | P2 | Les réponses tardives étaient protégées par generation/scope mais certaines lectures XHR continuaient après changement d’école/élève/période ou démontage. | Annulation XHR ajoutée aux lectures détenues par les effets, avec maintien des gardes de scope. |
| SEC-13-07 | P2 | `expo-doctor` reste à 16/18 sur deux configurations natives existantes. | Inchangé, hors périmètre Phase 13 : champ `android.usesCleartextTraffic` rejeté par schéma Expo et propriétés app.json non synchronisées avec `android/ios`. À traiter dans la phase de configuration/build, sans baisser TLS. |

## Inventaire de stockage local

| Clé | Valeur | Stockage | Rétention | Sensibilité | Suppression à la déconnexion | Justification |
|---|---|---|---|---|---|---|
| `manahij.session.v1` | URL serveur + bearer token | Expo SecureStore | Jusqu’au logout, expiration, serveur changé ou session HTTPS rejetée | Élevée | Oui | Restaurer l’authentification sans conserver de mot de passe. |
| `manahij.webAppUrl` | Origine de l’établissement | AsyncStorage | Jusqu’à oubli/modification de l’adresse | Faible à modérée | Non; retirée par « oublier l’adresse » | Configuration requise à la reconnexion. La restauration revalide maintenant le schéma URL. |
| `campusflow.onboarding.completed.v1` | booléen | AsyncStorage | Persistante | Faible | Non | Ne pas répéter l’onboarding. |
| `campusflow.appearance.dark.v1` | booléen | AsyncStorage | Persistante | Faible | Non | Préférence d’apparence. |
| `campusflow.language.v1` | `fr`/`en` | AsyncStorage | Persistante | Faible | Non | Préférence de langue. |
| `@campusflow/push-permission-requested/v1/{userId}` | booléen | AsyncStorage | Persiste par utilisateur local | Faible, identifiant dans la clé | Non; ne contient pas de token push | Ne pas redemander la permission sans fin. À confirmer que l’effacement du profil local est souhaité au changement d’utilisateur. |
| données API (élèves, finance, messages, présence, emploi du temps) | états React en mémoire | Mémoire application | Vie de l’instance et scopes | Élevée | Oui, purge déjà reliée au changement de session/scope/logout | Aucun cache disque métier observé; aucune persistance ajoutée. |
| mot de passe | saisie de formulaire | état mémoire UI | Effacé après login/logout | Très élevée | Oui | Jamais sauvegardé dans AsyncStorage/SecureStore. |

## Auth, logs et transport

- Le bearer token passe dans l’en-tête `Authorization`, pas dans les paramètres d’URL.
- Recherche statique de `console.log/warn/error` dans le code applicatif : aucun log de token, mot de passe ou donnée personnelle trouvé; les logs présents sont les scripts de vérification.
- Les erreurs serveur ne sont pas journalisées et l’interface traduit les statuts sans afficher les données arbitraires du serveur.
- URL par défaut et liens légaux configurés : HTTPS (`https://campusflow.ma`). Les champs d’adresse refusent identifiants/mots de passe intégrés et HTTP en production. La restauration applique maintenant le même garde.
- Aucun désactivateur TLS ou exception de certificat n’a été trouvé dans le code mobile audité. `usesCleartextTraffic` reste une alerte de configuration à vérifier dans l’artefact natif; le manifeste fusionné n’a pas été audité dans cette phase.
- 401 conserve l’expiration et purge locale; 403 reste un refus d’accès et ne déconnecte pas par défaut.
- Aucun nouvel endpoint, permission ou contrat API n’a été introduit.
- Vérification `serverUrlRules` : 8 assertions dédiées, intégrées au garde de restauration/connexion.

## Protocole requis pour valider les autorisations backend (SEC-13-01, P0 ouvert)

À réaliser exclusivement sur une base/API de test avec deux établissements et comptes contrôlés :

1. Se connecter avec utilisateur A autorisé dans école A et vérifier ses écoles/permissions retournées.
2. Répéter chaque lecture sensible (élèves, finances, présence, messages, planning, transport) avec un ID d’école B non autorisé; obtenir un refus sans données B.
3. Remplacer séparément `enrollment_id` et identifiants de message par ceux d’un autre élève; vérifier l’autorisation au niveau dossier/ligne, pas uniquement l’écran ou le rôle.
4. Tester pagination, filtres et années scolaires en conservant le même refus inter-écoles.
5. Rejouer avec parent, élève, profil inconnu, session expirée et sans permission; confirmer qu’un ID deviné ne lève pas le scope.
6. Examiner les logs backend pour s’assurer que bearer tokens, mots de passe, payloads personnels ne sont pas écrits.
7. Conserver demandes, statuts HTTP, identifiants de test pseudonymisés et version commit/API; ne pas tester sur production.

## Dépendances

`npm ls --depth=0` : dépendances installées cohérentes avec Expo SDK 54 (Expo 54.0.38, React Native 0.81.5). `npx expo install --check` passe. `npm audit --omit=dev` signale 26 vulnérabilités dans l’arbre calculé, dont des outils transitifs (Expo CLI/Metro, `cross-spawn`, `postcss`, `tar`, `image-size`) et des dépendances Expo/RN directes. Le rapport npm montre des chemins de correctif par downgrade majeur non compatible; aucun changement automatique de versions n’a été fait. Cet audit dépend du registre advisories courant et ne prouve pas qu’un module est embarqué/utilisé par le runtime de l’application.

## Limites et validations restant ouvertes

- Aucune preuve des contrôles d’accès backend; P0.
- Signature d’un AAB EAS effectivement publié, Play App Signing et secrets d’accès EAS à vérifier dans la console; P0. Le debug signing local est explicitement visible dans `android/app/build.gradle`.
- Aucun appareil ADB disponible; pas de mesure mémoire, trafic, temps de démarrage, tests hors-ligne sur appareil ou observation de storage natif.
- Aucune migration de dépendance dans Phase 13; avis critiques/élevés à traiter avant de considérer le pipeline de release propre.
- Aucune config native ni identifiant/signe de plateforme modifié.

## Mise à jour dépendances et release — 14 décembre 2026

`npm audit fix --ignore-scripts` a appliqué seulement les mises à jour compatibles sans `--force`; l’audit est passé de 26 (1 critique, 3 élevées, 22 modérées) à 25 (0 critique, 3 élevées, 22 modérées). Les avis restants comprennent notamment `css-what`, `glob`/`minimatch`, `postcss` et `tar` dans l’arbre Expo/RN. Les correctifs npm restants proposés pour certains chemins supposent des ruptures de version Expo/RN/SVG; pas de migration majeure appliquée. Après retrait de `expo-print` et `expo-sharing`, il reste 25 avis : la majorité est dans les outils/transitifs Expo/Metro et cela n’établit pas leur inclusion dans le binaire.

Le champ Expo `android.usesCleartextTraffic` a été retiré de `app.json` après confirmation du schéma; le manifeste principal Android garde `android:usesCleartextTraffic="false"`. Expo Doctor reste à 17/18 à cause de propriétés natives `app.json` non synchronisées avec les dossiers `android/ios`. Le profil Gradle release local utilise toujours `signingConfigs.debug`; aucune clé n’a été créée ou remplacée. Risques P0 et contrôles de certificat restent ouverts.

## Phase 15.1 — signature et transport Android (14 décembre 2026)

- Correction locale : `buildTypes.release` utilise maintenant `signingConfigs.release`; seul `debug` utilise la clé debug. Aucune valeur de credential, clé, keystore de production ou mot de passe dans le dépôt.
- `.gitignore` exclut `/credentials.json`. EAS profile résolu : credentials `remote`; existence et empreinte du keystore distant non vérifiées.
- Main manifest conserve `usesCleartextTraffic=false`; cleartext autorisé uniquement par les manifestes `debug`/`debugOptimized`. La fusion release n’a pas pu être construite : Android SDK introuvable. Pas de preuve sur l’artefact fusionné.
- Aucun AAB trouvé, aucun certificat vérifié; P0 signature toujours ouvert. Procédure détaillée dans `docs/ANDROID_SIGNING_VALIDATION.md`.

## Phase 15.2 — isolation API et session (14 décembre 2026)

- 18 routes Laravel v1 inventoriées; 17 protégées par `AuthenticateMobileToken`, une route login publique et limitée. Matrice : `docs/API_SECURITY_TEST_MATRIX.md`; détail backend : `C:\xampp\htdocs\manahij-school\docs\MOBILE_API_SECURITY_VALIDATION.md`.
- Tests API ciblés backend : 16/16, 314 assertions sur SQLite `:memory:`. Les nouveaux tests couvrent le 429 après cinq essais/minute, refus du compte inactif, bearer absent, parent/sibling, école/année étrangère, finances, présence, notes, messages, transport et planning. Les tests Homework de Phase 16.2 sont réutilisés.
- Suite Laravel complète : 162 réussis, 29 échecs, 2 749 assertions. Les 29 échecs sont les mêmes cas que ceux documentés au baseline Phase 16.2; aucun nouvel échec.
- Mobile : `npm run typecheck` et les 13 suites automatisées passent, dont API/annulation, HTTPS, auth, navigation, école, finance, messages, Homework, contraste et i18n.
- **P0 isolation serveur cible ouvert** : aucun environnement de préproduction autorisé ni compte synthétique disponible. Les tests locaux ne prouvent pas la version/configuration déployée.
- **P1 portée des rôles mobiles à confirmer** : l’API permet certaines lectures staff selon les permissions; la visibilité des écrans n’est pas une barrière réseau. Aucun rôle ou accès n’a été modifié.
- Concurrence MySQL non vérifiée; SQLite ne simule pas les verrous de ligne. Risque P0 signature Android inchangé.
- Aucun appel à la production, build, déploiement, commit ou push.
- Git diff checks : `git diff --check` ne relève pas d’espace fautif dans les modifications non indexées de cette phase. `git diff --cached --check` signale toutefois cinq espaces finaux préexistants dans les documents déjà indexés `ANDROID_SIGNING_VALIDATION.md`, `FINAL_PROJECT_STATUS.md`, `NATIVE_CONFIGURATION_REPORT.md` et `PRODUCTION_READINESS_REPORT.md`; l’index initial a été préservé, ils n’ont pas été retouchés ni réindexés.

## Phase 15.3 — dépendances npm (14 décembre 2026)
- Baseline capturée : `npm audit` 25 nœuds vulnérables (0 critique, 3 hautes, 22 modérées); après le correctif PostCSS : 23 (0 critique, 2 hautes, 21 modérées).
- `postcss@8.5.23` est résolu par override de majeure 8; typecheck, 13 suites et exports Android/iOS réussis.
- Restent notamment `image-size@1.2.1` (Metro demande ^1.0.2; fix amont 2.x) et `tar@7.5.24` (Expo CLI demande ^7.5.2; fixes 8.x); pas de forçage de majeure.
- Modérés transitifs Expo/RN/SVG documentés; aucune assertion que l’audit npm représente exactement le contenu de l’APK/AAB.
- P0 signature AAB et isolation backend / P1 permissions restent ouverts. Rapport : `DEPENDENCY_SECURITY_REPORT.md`.

## Phase 15.4 — preuve et environnements

Aucun trafic de production émis. Le client pointe sur `https://campusflow.ma`; l’API de recette n’est pas fournie. Tests backend limités aux tests PHPUnit existants sur SQLite `:memory:` (16 tests, 314 assertions), sans MySQL ni instance distante. Un APK local étiqueté release est signé par le certificat Android Debug; il ne valide pas la signature Play. Les 2 P0 signature AAB/isolation hébergée, P1 permissions staff et vulnérabilités npm résiduelles restent ouverts. Voir `docs/MOBILE_DEFECT_REGISTER.md`.
