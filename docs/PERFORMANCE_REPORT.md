# Phase 13 — Rapport performance et API

Date de contrôle : 11 décembre 2026. Périmètre : client mobile React Native/Expo. Aucun backend, compte de production, appareil ou build natif n’a été sollicité.

## État initial et constats

| ID | Priorité | Constat initial | Impact / statut |
|---|---:|---|---|
| PERF-13-01 | P1 | `MobileApp.tsx` orchestrait session, navigation, notifications et plusieurs flux de données dans 1 019 lignes. | Complexité réelle, mais pas de traceur de rendu montrant un goulot; extraction non faite pour éviter un découpage spéculatif. |
| PERF-13-02 | P2 | Les principaux effets de lecture invalidaient les réponses par `alive`/generation/scope, sans interrompre XHR. | Requêtes obsolètes continuaient après changement de contexte; corrigé avec AbortController pour lectures liées aux effets. |
| PERF-13-03 | P2 | Cache et déduplication générale absents. | Conservés absents : pas de mesure prouvant un bénéfice, et les données financières, scolaires et messages sont sensibles et dépendantes du scope. |
| PERF-13-04 | P2 | Listes élèves/messages utilisent le chargement paginé; autres listes visibles ne montrent pas de volume justifiant une migration globale vers FlatList. | Aucun changement de rendu de liste sans preuve de problème mémoire/scroll. |
| PERF-13-05 | P2 | Assets d’image volumineux dans les exports. | À optimiser ultérieurement avec validation visuelle; aucun changement visuel pendant cette phase. |

## Requêtes HTTP

- Le client XHR commun conserve un délai existant de **25 000 ms**, désormais défini par `API_REQUEST_TIMEOUT_MS`.
- Il prend en charge `AbortSignal`, refuse les signaux déjà annulés, appelle `XMLHttpRequest.abort()`, retire les gestionnaires après résolution et distingue `ApiCancellationError`, `ApiTimeoutError` et les erreurs réseau/HTTP.
- Les effets lecture du tableau de bord, transport, recherche initiale élèves, finance, assiduité, planning réessayé et compteur non lus annulent leurs GET lors du nettoyage de leur scope. Les gardes `alive`, `sessionGenerationRef` et scopes demeurent comme seconde barrière.
- Pagination, actualisation manuelle, changement du filtre Messages, authentification et mutations restent indépendants; aucun partage/dédoublonnage risquant d’annuler le travail d’un autre consommateur.
- Aucun retry automatique ajouté : les erreurs de validation, 401/403 et écritures ne sont pas rejouées. Les retries restent pilotés par l’utilisateur et ciblés.
- Les erreurs destinées à l’interface restent génériques et localisées via `errorMessage`; aucun texte brut serveur n’est affiché par les écrans. Le détail serveur peut être conservé dans `ApiError` pour la classification login, mais aucun log ne le journalise.

## Mesures reproductibles

| Mesure | Avant (export Phase 12) | Après (Phase 13) | Interprétation |
|---|---:|---:|---|
| Export Android JS/Hermes | 3 133 541 octets, 1 020 modules | 3 137 636 octets, 1 021 modules | +4 095 octets; fonctionnalité d’annulation/test URL ajoutée, pas une optimisation de taille. |
| Export iOS JS/Hermes | 3 121 028 octets, 1 020 modules | 3 125 132 octets, 1 021 modules | +4 104 octets; pas d’amélioration de taille revendiquée. |
| Images émises par Metro | 4 images: 4 705 511 octets source | mêmes ressources | `campusflow-icon.png` 1 139 647; onboarding 1 102 182, 1 271 930 et 1 191 752 octets. Les octets APK/AAB compressés ne sont pas mesurés. |
| Temps de démarrage, fluidité, mémoire, trafic réel | Non mesuré | Non mesuré | Aucun appareil/ADB ni session de profiling connecté; aucune estimation présentée comme mesure. |
| Taille AAB/APK et démarrage à froid | Non mesuré | Non mesuré | Les exports Expo sont des bundles JS, pas des builds natifs. |

L’export n’inclut pas `campusflow-wordmark.png`; le fichier source mesure 533 394 octets. Dix-neuf polices d’icônes sont listées dans l’export, leur besoin exact n’a pas été profilé. Ce sont des candidats pour une phase d’optimisation dédiée, pas des réductions revendiquées ici.

## Vérification

- `npm run typecheck` : réussi.
- `npm run test:api-client` : 11 assertions couvrant timeout, annulation avant/pendant la requête, réponse de scope courant, réponse obsolète, nettoyage listeners, succès et erreur HTTP.
- `npm run test:server-url` : 8 assertions couvrant HTTPS, HTTP développement uniquement, schémas inconnus, URL mal formée et credentials intégrés.
- `npm run test:school` et `npm run test:messages` : réussis après raccordement du signal.
- Suites non-régression complètes : feedback 33, navigation 25, auth 14, home 22, school 12 scénarios Phase 08.1, messages 33, finance 16, profile 27, thème 11; toutes réussies.
- Exports Expo Android/iOS : réussis, 1 021 modules chacun.
- `adb` absent; aucun test sur appareil ni chronométrage réseau réel.

## Décision d’architecture

Pas de cache mémoire, stockage persistant métier, retry automatique ou déduplication globale. Ces mécanismes ne sont pas justifiés par des mesures et pourraient exposer des données inter-comptes ou confondre école/année/élève/filtre. L’annulation est limitée à un effet qui possède exclusivement ses lectures et ne change ni endpoint ni contrat API.
