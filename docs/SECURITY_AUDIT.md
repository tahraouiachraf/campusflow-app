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
