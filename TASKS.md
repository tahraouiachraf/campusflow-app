# Suivi des phases CampusFlow

Le suivi détaillé et les critères des 15 phases sont dans [docs/TASKS.md](docs/TASKS.md). Le rapport UX initial est dans [docs/UX_AUDIT.md](docs/UX_AUDIT.md); le rapport général et l’état initial Expo sont dans [docs/AUDIT_REPORT.md](docs/AUDIT_REPORT.md).

## État actuel

- ✅ Phase 01 — audit global et état initial réalisés.
- ✅ Phase 02 — Design System centralisé; contrôle visuel terrain reste à faire.
- ✅ Phase 03 — composants UI partagés et migrations prioritaires; contrôle visuel terrain reste à faire.
- 🧪 Phase 04 — profils parent/élève implémentés; essais API/appareil restent ouverts.
- 🧪 Phase 05 — implémentation validée par l’utilisateur; vérifications appareil restent ouvertes.
- 🧪 Phase 06 — Implémentation technique validée; parcours API/SecureStore/clavier sur appareils restent ouverts.
- 🧪 Phase 07 — HomeScreen amélioré et contrôles statiques/exports réussis; validation visuelle/API de démonstration en attente.
- ⏳ Phases 08 à 15 — non commencées.

**Progression par phases :** 3/15 phases clôturées (20 %); Phases 04 à 07 implémentées avec validations terrain restantes; 8 phases à venir; 0 bloquée.

**Dernière étape réalisée :** Phase 07 — chargement indépendant des blocs Home, retries ciblés et conservation des données après erreur d’actualisation.
**Étape en cours :** Phase 07 — code et contrôles automatisés terminés; API réelle et revue visuelle à effectuer. Aucun appareil Android n’est connecté.
**Prochaine action :** présenter le rapport Phase 07 et attendre validation explicite avant la Phase 08.
**Limites :** Expo Doctor 16/18 (schéma `android.usesCleartextTraffic` et propriétés natives non synchronisées); aucun appareil iOS/Android détecté. Signature Android et autorisations backend P0 toujours ouvertes.

Les constats détaillés, priorités, impacts, fichiers et solutions figurent dans `docs/UX_AUDIT.md`.

### Phase 04 — Profils et expérience utilisateur (10 décembre 2026)

- [x] **PROFILE-04-01** — Résoudre uniquement les rôles mobiles `parent` et `student`; profils inconnus ou mixtes limités à un état non pris en charge.
- [x] **PROFILE-04-02** — Sélection automatique uniquement lorsqu’un seul dossier API autorisé est disponible; plusieurs dossiers nécessitent un choix explicite et un compte élève avec plusieurs dossiers reste ambigu.
- [x] **PROFILE-04-03** — Afficher au compte élève son propre profil scolaire; masquer « Mes enfants » dans Menu/navigation élève et éviter le message parent « Aucun enfant lié ».
- [x] **PROFILE-04-04** — Différencier zéro dossier, profil élève ambigu, année scolaire absente, erreur API et chargement; afficher une action Réessayer ou assistance officielle lorsque configurée.
- [x] **PROFILE-04-05** — Synchroniser la sélection entre Accueil, Vie scolaire, présence, planning et paiements; vider les données scolarité/messages lors de la déconnexion et isoler le contenu par utilisateur/établissement/année.
- [ ] **PROFILE-04-06** — Vérifier les scénarios sur l’API réelle et sur Android/iOS (parent zéro/un/plusieurs enfants, élève unique/ambigu, changement d’école, erreurs, déconnexion); aucun accès appareil/API de compte n’a été exécuté pour cette phase.

**Contrôles de code effectués :** tests isolés sur le résolveur de rôle/sélection (10 assertions passées); `npx tsc --noEmit` passe après raccordement. Exports Expo Android/iOS et `git diff --check` en cours de validation. Pas de changement backend, d’API, de rôles métier ni de données.

## Phase 05 — Navigation globale (10 décembre 2026)

- [x] NAV-05-01 — Définir les routes typées, métadonnées de page et destinations Menu/BottomNavigation dans src/navigation/routes.ts.
- [x] NAV-05-02 — Remplacer les états séparés tab, schoolPage et studentPage par une route canonique et une pile Retour (useAppNavigation).
- [x] NAV-05-03 — Synchroniser l’onglet actif depuis la destination réelle; finance n’active aucun onglet; sous-pages scolaires activent Vie scolaire.
- [x] NAV-05-04 — Partager le PageHeader pour les pages concernées; conserver les en-têtes internes Home et Vie scolaire.
- [x] NAV-05-05 — Retirer l’état actif visuel du Menu et conserver ses destinations, contrôles et badge messages.
- [x] NAV-05-06 — Appliquer les gardes parent/élève, permission Transport et flag Notes; couvrir Menu, accès rapides, notifications et Retour matériel.
- [x] NAV-05-07 — Restaurer le scroll au retour et démarrer les nouvelles destinations en haut.
- [🧪] NAV-05-08 — TypeScript, Expo install check, diff check, assertions et exports Metro Android/iOS passés; revue visuelle appareil en attente. Expo Doctor : 15/18, dont deux alertes de configuration déjà documentées et un échec réseau React Native Directory.

Fichiers Phase 05 : src/navigation/routes.ts, src/navigation/useAppNavigation.ts, src/navigation/activeTab.ts, src/components/BottomNavigation.tsx, src/components/PageHeader.tsx, src/features/menu/screens/MenuScreen.tsx, src/app/MobileApp.tsx.
Dernière action Phase 05 : assertions et exports Android/iOS. L’utilisateur a validé l’implémentation Phase 05; la revue appareil reste suivie comme une vérification terrain ouverte.

## Phase 06 — Authentification et session (10 décembre 2026)

| ID | Description | Priorité | Statut | Écrans | Fichiers modifiés | Tests | Restant |
|---|---|---:|---|---|---|---|---|
| AUTH-06-01 | Login sur primitives partagées, champs obligatoires et erreurs proches du champ; conserver identifiant libre, mot de passe exact, autofill, clavier | P1 | ✅ Code/test ciblé | Login | `src/features/auth/screens/AuthenticationScreen.tsx`, `src/shared/components/AppPrimitives.tsx`, `src/features/auth/authenticationRules.ts` | TypeScript; auth tests | Vérification clavier/autofill sur iOS/Android |
| AUTH-06-02 | Empêcher les doubles soumissions; messages non techniques et traduits pour identifiants, réseau, timeout, 403 et serveur | P0 | ✅ Code/test ciblé | Login | `src/app/MobileApp.tsx`, `src/features/auth/authenticationRules.ts`, `src/features/auth/verify-auth.cjs`, `src/i18n/translations/en.ts`, `package.json` | 14 assertions auth | Parcours backend avec erreurs réelles |
| AUTH-06-03 | Restaurer préférences avant l’écran, vérifier session, conserver une session en cas réseau/403 | P1 | ✅ Vérification statique | Démarrage | `src/app/MobileApp.tsx`, `src/features/auth/authenticationRules.ts` | TypeScript/tests | Cas offline et SecureStore sur appareil |
| AUTH-06-04 | Déconnexion locale immédiate, purge des données et fermeture des routes; dédupliquer 401 et ignorer les réponses tardives | P0 | ✅ Vérification statique | Profil et écrans authentifiés | `src/app/MobileApp.tsx` | TypeScript; navigation 25 | Test tactile/retour Android et réponses tardives intégré |
| AUTH-06-05 | Préserver AppFooter et source HTTPS de confidentialité; copyright année dynamique et version profil dynamique | P1 | ✅ Réutilisation vérifiée | Login, Profil | Composants existants `src/components/AppFooter.tsx`, `src/config/legalLinks.ts` | TypeScript | Test d’ouverture du lien sur appareil |
| AUTH-06-06 | Scénarios AUTH-01..27 Light/Dark FR/EN, profils, accessibilité et appareils | P1 | 🧪 En attente | Login/session/Profil | Aucun natif | Exports JS des deux plateformes | Compte/API de test et appareil disponibles requis |
| AUTH-06-07 | Non-régression et documentation | P1 | 🧪 Contrôles statiques passés | Projet | `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/UX_AUDIT.md`, `docs/AUDIT_REPORT.md`, `docs/PLAN-ACTION.md`, `docs/TASKS.md`, `TASKS.md` | TypeScript, 14 auth, 25 navigation, Expo install check, Expo Doctor 15/18, exports Android/iOS, diff check | Anomalies Doctor et revue terrain ouvertes |

Créés : `src/features/auth/authenticationRules.ts`, `src/features/auth/verify-auth.cjs`. Aucun package ajouté, aucun endpoint, payload, rôle, permission, configuration native ou signature modifié. Aucun fichier supprimé. Les changements Git staged/unstaged présents avant cette phase ont été conservés; aucun commit/push.

Phase 06 : implémentation technique validée; tests Login/session sur appareils/backend restent ouverts en parallèle, sans bloquer la Phase 07.

## Phase 07 — HomeScreen

- [x] Tableau de bord parent/élève avec carte scolaire partagée, accès conditionnels et permissions conservées.
- [x] Aperçu d’emploi du temps récurrent, sans date de cours inventée; masqué sans profil sélectionné.
- [x] Assiduité ventilant les absences justifiées et non justifiées.
- [x] Situation financière basée sur le résumé API et échéances avec solde restant positif.
- [x] Messages récents, compteur non lus partagé et format 99+.
- [x] Chargement progressif, erreurs indépendantes, conservation des données déjà chargées.
- [x] Réessais ciblés pour chaque bloc et profils scolaires.
- [x] Tests ciblés, TypeScript et exports JavaScript Android/iOS.
- [ ] Validation visuelle sur appareil, API authentifiée de démonstration, Light/Dark et FR/EN.


### Phase 07 — contrôles

- `npm run typecheck` : réussi.
- `npm run test:home` : 22 assertions; `npm run test:auth` : 14; `npm run test:navigation` : 25 — réussis.
- `npx expo install --check` : dépendances à jour.
- Exports Expo Android et iOS : réussis (bundles JavaScript, pas builds natifs).
- `npx expo-doctor` : 16/18; alertes de configuration natives hors périmètre conservées.
- `git diff --check` : réussi; seuls avertissements LF/CRLF existants.
- Appareil/API : non vérifiés; `adb devices` ne retourne aucun appareil.


Phase 07 : les erreurs affichent une action de relance propre à chaque bloc (emploi du temps, assiduité, finances, messages). Cela remplace la limitation de rafraîchissement global mentionnée dans la première note UX.
