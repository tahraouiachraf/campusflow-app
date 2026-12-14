# CampusFlow — Audit UX initial

**Phase :** 01 — audit global, sans modification du code applicatif  
**Date :** 10 décembre 2026  
**Périmètre :** dépôt mobile `C:\NDev\Projets\reactnative\manahij-app`  
**Méthode :** lecture statique de l’architecture, des composants, de la navigation, des services, des écrans, des ressources et des configurations; contrôles TypeScript et Expo. Les parcours d’appareil, l’API de production et le backend n’ont pas été testés dans cette phase.

## Résumé

CampusFlow est une application React Native avec Expo SDK 54, React Native 0.81.5 et TypeScript strict. Le code est maintenant organisé par domaines (`auth`, `home`, `students`, `school`, `finance`, `profile`, `menu`, `onboarding`) et dispose de composants partagés pour le header, le layout, la navigation, les icônes, les états vides, les profils scolaires, les skeletons et les tokens.

Le comportement parent/élève est en partie traité dans la source actuelle : le rôle élève masque l’accès « Mes enfants » et les panneaux d’absence d’enfants; les données scolaires et financières sont associées au profil sélectionné dans l’état racine et les appels dépendants sont bloqués tant qu’il n’existe pas de sélection. La carte Profil scolaire n’est cependant pas présentée à l’élève lui-même. Le symptôme de la capture « No children linked » n’est pas reproduit par les conditions actuelles du code; il faut vérifier que le build installé correspond à cette source et que l’API fournit bien l’inscription de l’élève.

**État initial des contrôles :** `npx tsc --noEmit` réussi; `npx expo install --check` réussi; `npx expo-doctor` 16/18. Aucun script lint, unitaire ou E2E n’existe dans `package.json`. La vérification visuelle exhaustive, les parcours iOS et les tests d’API/back-end restent à faire.

## Anomalies et améliorations classées

| ID | Priorité | Fichier(s) | Constat observé | Impact utilisateur / produit | Solution proposée |
|---|---|---|---|---|---|
| UX-01 | **P0** | `android/app/build.gradle` | Le build type `release` utilise `signingConfigs.debug`; la configuration native contient aussi le keystore debug. | Un artefact local release peut être signé avec une clé de debug et ne convient pas à une publication durable. | Configurer la signature release EAS/Play, retirer la signature debug de release, produire un AAB et vérifier son certificat avant publication. |
| UX-02 | **P0** | `src/app/MobileApp.tsx`, `src/features/*/services/*`; backend hors dépôt | Les contrôles d’accès par établissement et par élève ne sont pas vérifiables depuis le seul client mobile. Le client envoie identifiants d’établissement et d’inscription aux API. | Une validation uniquement côté application ne protège pas les dossiers d’élèves et données financières. | Faire auditer les autorisations côté serveur; tester qu’un jeton ne peut lire les inscriptions d’un autre utilisateur/établissement. Aucun accès backend n’était disponible pour cette phase. |
| UX-03 | **P1** | `app.json` | Expo Doctor rejette `android.usesCleartextTraffic` comme propriété non reconnue. Le projet contient en plus les dossiers natifs Android/iOS et des propriétés Prebuild dans `app.json`; Expo signale qu’elles peuvent ne pas être synchronisées. Le manifeste Android principal a `usesCleartextTraffic=false`; les variantes debug l’autorisent. | Configuration ambiguë et possibilité d’écart entre les builds natifs et la configuration déclarée. | Après validation de la stratégie native/CNG, retirer ou déplacer la propriété non prise en charge et confirmer le manifeste de chaque variante; conserver HTTP désactivé dans release. |
| UX-04 | **P1** | `src/features/home/screens/HomeScreen.tsx`, `src/features/school/screens/SchoolScreen.tsx`, `src/app/MobileApp.tsx`, `src/components/SchoolProfileCard.tsx` | Les écrans masquent correctement la carte parent « enfants » pour un rôle élève, mais ne montrent pas à cet élève la carte récapitulative de son propre profil (classe/année). Le choix automatique dépend de l’inscription retournée par `GET /schools/{id}/students`. | L’élève voit son nom dans le header, sans repère clair de son dossier scolaire; si l’API ne renvoie pas son inscription, les données dépendantes restent indisponibles. | Prévoir un rendu « Mon profil scolaire » sans sélecteur pour l’élève; vérifier les cas API 0/1 et comparer le build installé à la source. |
| UX-05 | **P1** | `src/components/EmptyState.tsx`, `src/features/home/screens/HomeScreen.tsx`, `src/features/school/screens/SchoolScreen.tsx` | Les états parent sans élève associé expliquent l’absence de données, mais le composant `EmptyState` n’offre pas d’action. | L’utilisateur ne sait pas comment faire associer son enfant ni à qui s’adresser. | Ajouter, dans une phase ultérieure, une action de contact/assistance seulement si une destination réelle est configurée; garder un état sans action si aucune destination n’existe. |
| UX-06 | **P1** | `src/app/MobileApp.tsx`, `src/features/home/**` | Constat initial : un seul `retryKey` pouvait relancer des requêtes sans rapport avec l’erreur Home. | Temps d’attente et trafic évitables; données valides masquées durant une erreur d’actualisation. | **Corrigé en Phase 07 pour Home** : retries distincts profil/emploi du temps/assiduité/finances; messages via refresh existant; données conservées et erreurs locales. Les autres écrans gardent leur mécanisme existant. |
| UX-07 | **P1** | `src/app/MobileApp.tsx` | Le module racine regroupe navigation, session, rôle, sélection scolaire, plusieurs flux API et erreurs dans environ 710 lignes. | Les changements de parcours peuvent créer des régressions entre domaines et rendent les tests ciblés difficiles. | Extraire progressivement les hooks/services d’orchestration et la résolution des états par domaine sans changer les contrats API. |
| UX-08 | **P1** | `package.json`, projet entier | Aucun script ni fichier de tests unitaires/intégration/E2E et aucun lint n’a été identifié. | Les cas parent/élève, états d’erreur, navigation et thèmes ne sont pas protégés par une validation automatique. | Définir une première suite de tests des règles de rôle/sélection, erreurs et parcours principaux; ajouter une vérification statique/lint dans CI après choix d’outillage. |
| UX-09 | **P1** | `src/theme.ts`, `src/theme/tokens.ts`, `src/features/**`, `src/components/**` | Les tokens sémantiques existaient, mais `theme.ts` réunissait styles globaux, conversions Light/Dark et palettes écran. L’estimation initiale d’environ 259 lignes de styles couleur était approximative; une mesure reproductible effectuée en Phase 02 compte 138 lignes/208 occurrences avant migration et 30 lignes/44 occurrences après. | Une modification de palette peut diverger selon l’écran ou donner un contraste différent en Dark. | Phase 02 a enrichi les tokens et migré les palettes les plus dupliquées; poursuivre l’adoption screen par screen et ne retirer la façade `theme.ts` qu’après vérification visuelle. |
| UX-10 | **P2** | `src/features/home/screens/HomeScreen.tsx`, `src/features/students/components/*`, `src/components/SchoolProfileCard.tsx` | Des accents et variantes pastel étaient codés directement dans les composants (teintes par fonctionnalité, surfaces de carte et avatar). | La cohérence du contraste et l’évolution de palette demandent des retouches dispersées. | Phase 02 ajoute `featureColors/getFeatureColors` Light/Dark et raccorde Accueil, Menu, Élèves, Profil, Vie scolaire et carte financière; continuer les autres écrans lors de leur phase UI. |
| UX-11 | **P2** | `src/components/EmptyState.tsx` et appels depuis les écrans | L’état vide est réutilisable, mais ne sépare pas structurellement l’absence de données, l’absence de résultat de recherche, l’accès refusé et l’absence de configuration; les appels construisent leur sens avec du texte uniquement. | Les messages et les actions peuvent varier selon l’écran et être difficiles à parcourir pour les technologies d’assistance. | Formaliser des variantes sémantiques et une action optionnelle, sans confondre réponse vide et erreur API. |
| UX-12 | **P2** | `src/i18n/LanguageProvider.tsx`, `src/i18n/translations/en.ts`, `src/i18n/translations/fr.ts` | Le français est fourni comme texte source et `fr.ts` est vide; l’anglais est un dictionnaire séparé. Les préférences de langue et de thème sont restaurées de façon asynchrone après un état initial système/Light. | Une préférence enregistrée peut être brièvement remplacée à l’ouverture; l’absence de test de clés peut laisser du français à l’écran en anglais. | Charger les préférences avant le premier écran interactif et ajouter un contrôle de couverture des clés FR/EN; conserver le fallback français explicite. |
| UX-13 | **P2** | `src/services/http/apiClient.ts`, `src/app/MobileApp.tsx` | Les requêtes XHR ont un délai maximal de 25 s, sans annulation générique. Certains effets protègent l’état avec un scope, mais les requêtes peuvent continuer après changement de page/élève. | Réponse tardive, consommation réseau et complexité de rafraîchissement lors d’une navigation rapide. | Ajouter l’annulation/suppression des requêtes obsolètes et vérifier les scopes des flux messages, finance, élèves et présence. |
| UX-14 | **P2** | `src/features/auth/screens/AuthenticationScreen.tsx`, `src/components/BottomNavigation.tsx`, composants de listes et formulaires | Des libellés et états accessibles sont présents par endroits, mais aucun audit global VoiceOver/TalkBack, Dynamic Type, taille des zones tactiles, contraste ni Reduce Motion n’a été exécuté. | Risque de commandes incompréhensibles ou difficiles à activer selon l’appareil et les réglages d’accessibilité. | Vérifier chaque parcours assisté, les tailles de texte maximales, l’ordre de lecture, le contraste et la réduction d’animation sur appareils réels. |
| UX-15 | **P2** | `app.json`, `android/app/build.gradle`, `ios/*`, écrans complets | La configuration autorise les tablettes iOS, mais les tailles d’écran et le comportement iOS n’ont pas été vérifiés dans cette phase. | Débordements, Safe Areas ou clavier peuvent différer sur iPhone/iPad et Android compact. | Effectuer une matrice de validation petit/grand téléphone, tablette, encoche/Dynamic Island, clavier, FR/EN et Light/Dark. |
| UX-16 | **P2** | `package.json`, `src/` | `expo-print` et `expo-sharing` sont déclarés, sans référence dans `src` au moment de l’audit. | Dépendances potentiellement inutiles et maintenance de versions; leur retrait pourrait aussi casser un usage indirect ou futur. | Confirmer leur non-usage dans les builds et parcours, puis décider séparément de leur retrait. Aucun paquet n’a été supprimé. |
| UX-17 | **P3** | `src/features/**`, `src/components/**` | Les sous-pages ont des conventions de style et des composants de domaine adaptés; il reste à définir une courte convention de revue UI pour chaque nouveau écran. | Les nouveaux écrans risquent de recréer des cartes, titres et espacements similaires. | Une checklist de revue UI figure désormais dans `docs/DESIGN_SYSTEM.md`; son ajout à un template de contribution reste facultatif. |

## Comportements parent / élève observés dans le code

- `hasStudentRole()` normalise `student`, `eleve`, `learner` et les variantes avec accent/tiret.
- `BottomNavigation` masque l’onglet Élèves pour un compte élève; `HomeScreen` masque l’accès « Mes enfants » et `SchoolProfileCard` parent.
- `MobileApp.tsx` associe la sélection à un scope utilisateur/établissement/année et refuse une sélection qui ne figure pas dans les données reçues; il choisit le premier dossier reçu si aucun n’est sélectionné.
- Finance, présence et notes ne déclenchent pas leur requête si aucun élève sélectionné n’est disponible.
- Avec zéro dossier parent, Accueil et Vie scolaire affichent un état vide; il n’y a pas d’action d’aide directement intégrée à cet état.
- Ces constats sont statiques : l’API et les comptes parent/élève n’ont pas été exercés dans cette phase.

## Contrôles initiaux exécutés

| Contrôle | Résultat observé |
|---|---|
| `npx tsc --noEmit` | Réussi, code de sortie 0 |
| `npx expo install --check` | Réussi : dépendances conformes aux versions Expo attendues |
| `npx expo-doctor` | 16/18; deux alertes détaillées dans UX-03 |
| Scripts lint / test package | Absents de `package.json`; aucune suite n’a pu être lancée |
| Vérification UI sur appareil | Non exécutée dans Phase 01 |
| Tests API/backend | Non exécutés; backend hors périmètre accessible de ce dépôt |

## Décision de phase

**Phase 01 : audit et état initial établis.** Aucun fichier applicatif, aucune API et aucune donnée n’ont été modifiés dans cette phase. La Phase 02 ne commence qu’après validation du rapport par le propriétaire du projet.

## Actualisation — Phase 02 validée et réalisée (10 décembre 2026)

Le propriétaire a validé le démarrage de la Phase 02 après l’audit. Les palettes Light/Dark, tokens de géométrie, typographie, dimensions, motion et accents métier ont été enrichis dans `src/theme/tokens.ts`; `theme.ts` conserve sa façade de compatibilité. Les accents du Home/Menu, les styles Élèves, la présence, le Profil, la carte Profil scolaire et la bannière financière ont été raccordés.

La mesure identique à l’audit — `rg -n '#[0-9A-Fa-f]{3,8}\b|rgba\(' src/components src/features -g '*.ts' -g '*.tsx'` — passe de 138 lignes/208 occurrences avant migration à 30 lignes/44 occurrences après. Les textes sémantiques atteignent au moins 4,5:1 sur leurs surfaces de base; les accents d’icône fonctionnels contrôlés atteignent 3:1, après correction de deux teintes Light (Présences et Finances). Voir les limites d’inspection appareil et la mesure complète dans `docs/DESIGN_SYSTEM.md`.

Vérifié : TypeScript sans erreur; Expo install check conforme à la carte locale en mode hors ligne; `git diff --check` sans erreur. Expo Doctor est à 15/18 avec deux problèmes de configuration déjà audités et une réponse réseau inattendue pour React Native Directory. Aucun changement API, métier, permissions ou configuration native n’a été fait. L’inspection visuelle d’appareil n’a pas été exécutée, donc les composants migrés ne sont pas déclarés visuellement validés.

## Actualisation — Phase 03 composants UI (10 décembre 2026)

Le propriétaire a validé la Phase 02 et autorisé uniquement la Phase 03. L’inventaire a confirmé que `src/shared/components/AppPrimitives.tsx` exportait 10 primitives, mais que la plupart étaient peu utilisées; la recherche Élèves, les champs password Profil et les filtres Messages reproduisaient localement des structures de contrôles. Les composants Menu/Profil et les avatars avaient déjà des compositions partagées partielles.

### Constat et correction

| Sujet | Priorité | Constat | Impact | Correction de Phase 03 |
|---|---|---|---|---|
| Faible adoption des primitives | P1 | AppButton/AppInput/AppAvatar/AppBadge/AppIconButton et AppText n’étaient pas utilisés par les screens; styles interactifs locaux. | États accessibles, dimensions et feedback pouvaient diverger. | Noyau étendu; Profil, Menu, Élèves, Messages et Finance raccordés progressivement. |
| Champs de Profil non mutualisés | P1 | Trois champs mot de passe et leurs contrôles de visibilité étaient rendus localement. | Répétition du focus, icône œil et hauteur. | `AppPasswordInput` compose `AppInput` et `AppIconButton`; autofill et validations restent au screen. |
| Recherche et filtres locaux | P2 | `StudentSearchBar` et `MessageFilters` redéfinissaient wrappers, effacement et animation. | Incohérence possible entre les contrôles. | `AppSearchInput` et `AppTabs` réutilisés sans modifier callbacks, labels ou valeurs métier. |
| Avatar réimplémenté | P2 | Utilisateur et élève avaient deux fallbacks et pas de gestion commune d’image échouée. | Fallback non uniforme. | `AppAvatar` partagé dans UserProfileCard et StudentCard; les cadres restent spécifiques. |
| Lignes et badge de navigation | P2 | Menu et Profile composaient leurs lignes et badge Messages manuellement. | Cibles tactiles et chevrons divergeaient. | Menu/Profile utilisent `AppListItem`; compteur Menu utilise `AppBadge` dynamique. |
| Vérification sur appareil | P2 | L’export ne prouve pas la lisibilité, le toucher ou le comportement du clavier sur device. | Écarts thème/langue/fontScale/Safe Area inconnus. | Contrôle laissé ouvert; aucune validation visuelle revendiquée. |

### Vérifications Phase 03

- `npx tsc --noEmit` et `git diff --check` réussis.
- `npx expo install --check` confirme les dépendances à jour.
- Expo Doctor : 16/18; deux anomalies de configuration déjà consignées dans l’audit initial; aucun fichier natif/config n’a changé.
- Exports JavaScript Android et iOS réussis (1009 modules chacun), sorties sous `.expo/phase03-export-*`.
- Mesure littérale identique Phase 02 : 30 lignes/44 occurrences. Aucune API, route, autorisation, rôle ou règle métier modifiée.

**Phase 03 : implémentation et contrôles techniques terminés.** La revue visuelle Light/Dark, FR/EN sur appareil reste ouverte. L’état Phase 04 est consigné dans l’actualisation ci-dessous.

## Actualisation Phase 04 — profils et états métier (10 décembre 2026)

La Phase 04 a corrigé les constats UX-01/02 pour les comportements implémentés dans le client : résolution explicite parent/élève à partir du rôle déclaré par l’établissement, carte « Mon profil scolaire » pour l’élève, absence de la navigation « Mes enfants » hors profil parent, zéro dossier sans sélecteur, année absente séparée, erreur API avec retry et lien d’assistance uniquement si configuré. Pour les comptes parent avec plusieurs dossiers, l’utilisateur choisit explicitement; les données sélectionnées sont scopées par identité/école/année et réinitialisées à la déconnexion.

Le backend n’a pas été modifié; son filtrage d’autorisations demeure une hypothèse statique issue de la revue locale précédente. Les appels API réels par rôle, l’isolation multi-école sur serveur et la validation UI Android/iOS restent à vérifier. Les dix assertions exécutées couvrent seulement la fonction pure des rôles/sélection.

## Mise à jour Phase 05 — Navigation (10 décembre 2026)

| ID | Priorité | Constat | État après Phase 05 | Fichiers | Vérification / limite |
|---|---:|---|---|---|---|
| UX-NAV-01 | P1 | Plusieurs états indépendants pouvaient désynchroniser contenu, Retour et onglet actif. | Route canonique et pile communes; Retour Android et en-tête utilisent la même logique. | routes.ts, useAppNavigation.ts, MobileApp.tsx | TypeScript et assertions réussis; parcours appareil restant. |
| UX-NAV-02 | P1 | Finance héritait à tort de l’état actif « Enfants ». | Finance n’allume aucun onglet; les sous-pages scolaires sélectionnent Vie scolaire. | routes.ts, BottomNavigation.tsx | Correspondances testées; revue visuelle restante. |
| UX-NAV-03 | P2 | Le Menu et BottomNavigation signalaient tous deux la destination courante. | Toutes les lignes du Menu ont maintenant le même style; la sélection reste dans BottomNavigation. | MenuScreen.tsx | TypeScript passé; Light/Dark appareil à vérifier. |
| UX-NAV-04 | P2 | Les en-têtes et destinations manquaient d’une source partagée. | Métadonnées de route et composant PageHeader partagés; Home et racine Vie scolaire gardent leurs titres internes. | routes.ts, PageHeader.tsx, MobileApp.tsx | Compilation réussie; vérifier visuellement les titres à l’écran. |

## Actualisation — Authentification et session Phase 06 (10 décembre 2026)

| Constat UX/sécurité | Priorité | Correction | Fichiers | Vérification / limite |
|---|---:|---|---|---|
| Login redéfinissait ses champs et son bouton malgré les primitives communes. | P1 | Réutilisation de `AppInput`, `AppIconButton`, `AppButton` sans changer carte, vagues, thèmes ou footer validés. | AuthenticationScreen.tsx, AppPrimitives.tsx | TypeScript/exports; contrôle appareil non fait. |
| Validation obligatoire n’apparaissait pas près des champs. | P1 | Erreurs après interaction, aucune contrainte email imposée; mot de passe exact. | AuthenticationScreen.tsx, authenticationRules.ts, en.ts | 14 assertions; aucun test UI/clavier. |
| Doubles taps pouvaient partir avant le rendu de l’état loading. | P0 | Verrou synchrone du flux login; disabled/busy accessible. | MobileApp.tsx | Revue statique; test backend restant. |
| Erreur brute ou ambiguë risquait d’être rendue. | P0 | Classification locale credentials/réseau/timeout/403/serveur; 403 ne termine pas la session. | authenticationRules.ts, MobileApp.tsx, en.ts | Assertions; réponse réelle non injectée. |
| Déconnexion attendait le réseau et une requête tardive pouvait réécrire les données. | P0 | Purge locale/route immédiate; révocation non bloquante; génération et déduplication 401. | MobileApp.tsx | TypeScript/exports; API/appareil retardé non testé. |
| Préférences et SecureStore nécessitaient un séquencement contrôlé. | P1 | Thème/langue restaurés avant interface; réseau/403 conservent le jeton. | MobileApp.tsx, authenticationRules.ts | Tests ciblés; offline/SecureStore appareil restant. |

### Contrôles Phase 06

`npm run typecheck`, `npm run test:auth` (14), `npm run test:navigation` (25), `npx expo install --check`, exports JS Expo Android/iOS et `git diff --check` réussis. Expo Doctor : 15/18 (deux alertes de configuration et réponse annuaire inattendue). Pas de revue visuelle, capture, appel API authentifié ni build natif revendiqué.

## Phase 07 — HomeScreen

Ajout d’un accueil compact, d’un aperçu hebdomadaire trié par jour et heure, d’indicateurs de présence/absence/retard (justifiées et non justifiées), du payé et du solde restant, de l’échéance ouverte la plus proche et des deux derniers messages. Les créneaux sont récurrents et ne sont pas présentés comme des cours du jour. Les valeurs financières absentes restent indisponibles plutôt que converties en zéro. L’aperçu d’emploi du temps est masqué si aucun profil scolaire n’est sélectionné.


Phase 07 : l’emploi du temps et les messages se rendent dès que leur propre requête aboutit. Les erreurs affichent une relance par bloc; les dernières données valides restent visibles lors d’un échec.

### Résolution et limites Phase 07

- `npm run typecheck`, `test:home` (22 assertions), `test:auth` (14), `test:navigation` (25), `expo install --check`, exports JS Android/iOS et `git diff --check` réussis.
- Expo Doctor : 16/18. Les deux alertes sont liées à `android.usesCleartextTraffic` et à la présence de propriétés Prebuild avec dossiers natifs; elles sont préexistantes et laissées intactes.
- Aucun appareil n’est connecté (`adb devices` vide); API authentifiée, rendu Light/Dark FR/EN, formats de taille et accessibilité nécessitent validation terrain.
- Aucun endpoint, dépendance ou règle d’autorisation modifié; la Phase 08 reste en attente de validation explicite.

### Phase 06 — synchronisation de thème

- **P1 corrigé :** le Login recevait le défaut `darkMode=false`, car `MobileApp` ne lui transmettait pas le thème restauré, alors que les écrans connectés recevaient le thème racine. Ce décalage expliquait Login Light / Home Dark.
- **Correction :** transmission obligatoire du thème global au Login et à l’onboarding; StatusBar de démarrage synchronisée.
- **Comportement :** préférence explicite gardée en AsyncStorage, indépendante de l’authentification; première utilisation suit le système et ses changements tant qu’aucun choix explicite n’a été enregistré.
- **Contrôle terrain :** à documenter uniquement après essai réel sur appareil/émulateur.

## Mise à jour Phase 08 — 11 décembre 2026

- **Résolu dans le code :** faux statuts du planning inférés par l’heure du téléphone et dates de semaines non justifiées par le contrat API. Le planning est maintenant récurrent par jour.
- **Résolu dans le code :** calendrier d’assiduité non interactif, absence de filtre, compteurs incomplets et confusion des absences justifiées/non justifiées. Les jours sans données restent neutres.
- **Résolu dans le code :** chargement transport séquentiel qui retardait les autres contenus et erreur silencieuse; le transport dispose maintenant d’un scope, d’une erreur et d’un retry séparés, toujours protégés par permission.
- **À valider terrain :** tailles de cellules tactiles/calendrier, thème Light/Dark, traductions longues, lecteur d’écran, navigation Android et profils parent/élève.
- **Limitation persistante :** API ne fournit pas date réelle/annulation/fuseau de cours et ne fournit pas le nombre de séances attendues pour calculer un taux.

## Mise à jour Phase 08.1 — Vie scolaire (11 décembre 2026)

- Corrigé le cas de données d’assiduité masquées par une portée qui omettait utilisateur/mois; les réponses et erreurs utilisent désormais la même clé utilisateur/établissement/année/inscription/mois.
- Les rafraîchissements du planning, de l’assiduité et du transport gardent les dernières données de la portée active en cas d’échec; un changement de portée ne conserve pas les anciennes données à l’écran.
- Les statuts approximatifs ou non reconnus ne sont plus convertis en absence/présence. Les absences dont la justification n’est pas un booléen restent classées comme justification inconnue.
- Reste à valider sur appareil : rendu et navigation réelle du BottomSheet, accessibilité système, affichage Light/Dark FR/EN et erreurs API authentifiées.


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
## Mise à jour Phase 10 — Messages et notifications (2026-12-11)

- **UX-10-01 — recherche et pagination :** l’inbox peut filtrer localement les messages déjà téléchargés (sans prétendre rechercher côté serveur); limite annoncée et état « aucun résultat » avec possibilité de charger la page suivante. P2, implémenté, tests unitaires/statique passés; contrôle d’usage sur appareil reste ouvert.
- **UX-10-02 — cohérence du compteur :** Header, Menu, navigation et inbox tirent leur total de `unread_count` serveur; badge absent à zéro, chiffres exacts jusqu’à 99 puis `99+`. P1, implémenté et testé.
- **UX-10-03 — états d’erreur :** filtre/refresh/pagination gardent les lignes disponibles et proposent une reprise ciblée. Les erreurs réseau et liste vide restent distinctes. P1, implémenté; tests statiques et techniques passés.
- **UX-10-04 — notification et navigation :** aucune permission de notification refusée ne bloque l’inbox; une destination externe est ouverte seulement si elle correspond à Messages et à une école accessible. P1, implémenté/testé statiquement; parcours device reste ouvert.
- **Limites connues non maquettées :** le contrat n’expose pas d’action lu/non-lu, d’expéditeur individuel, de pièces jointes, de réponse ni de boîte de notifications persistantes.

## Mise à jour UX — Phase 11 Profil et Account (2026-12-11)

- Carte utilisateur identique au Menu; avatar API ou fallback icône, nom réellement fourni et établissement sur cette carte.
- Informations personnelles compactes : rôle parent/élève d’après le rôle autorisé et e-mail uniquement s’il existe. Aucun identifiant ou établissement redondant dans cette section; aucun champ contact inventé.
- Formulaire de changement de mot de passe existant maintenu. Account ne contient que politique de confidentialité et déconnexion.
- Lien légal accessible uniquement si URL HTTPS centrale valide. Message d’ouverture localisé si l’ouverture échoue.
- Confirmation déconnexion localisée FR/EN; annulation ne modifie pas la session. Confirmation déclenche le logout unique et fonctionne hors réseau côté local.
- Footer centré dynamique, pas de hauteur absolue; test responsive logiciel TypeScript passé, mais petits/grands écrans et taille de texte doivent être vus sur appareil.
- Navigation, statut actif et thème restent gérés par le shell global. Light/Dark et langue persistent après la sortie de session.
- Validation terrain et lectorat d’écran ouverts car `adb` et simulateur iOS sont absents.
## Audit Phase 12 — Feedback, états et animations (2026-12-11)

| ID | Priorité | Observation initiale | Fichiers | Correction / statut |
|---|---|---|---|---|
| UI-12-A | P1 | États d’erreur différents | FeedbackStates.tsx, SchoolProfileState.tsx, screens Home/School/Finance/Messages | Composant partagé, retry ciblé; tests passés |
| UI-12-B | P1 | Abonnements Reduce Motion redondants | Shared.tsx, hooks et composants animés | Listener central; TypeScript et contrôles statiques |
| UI-12-C | P1 | Erreur réseau générique pouvait être appelée offline | feedback.ts, FeedbackStates.tsx | Offline exige une confirmation; détecteur fiable absent |
| UI-12-D | P2 | Couleurs EmptyState fixes | EmptyState.tsx, thème | Tokens sémantiques dynamiques Light/Dark |
| UI-12-E | P2 | Rendu réel et lecteurs d’écran non vérifiés | Android/iOS | Ouvert; aucun test appareil revendiqué |

Les Skeletons par écran et le Shimmer commun existaient déjà; cette phase les consolide sans loader global. Voir TASKS.md pour les résultats.
Résultat des exports JS Expo : Android et iOS réussis (1 020 modules par plateforme); aucune validation native ou visuelle n’en découle.

## Audit UX/API Phase 13 — effets de réseau

| ID | Priorité | Constat | Correction / statut |
|---|---:|---|---|
| UX-13 | P2 | Les requêtes XHR associées à l’ancien établissement/élève/période continuaient malgré les gardes empêchant leur rendu. | GET appartenant aux effets annulés au cleanup; génération et scopes sont conservés. 11 assertions API et exports réussis. |
| API-13-04 | P2 | Délai et erreurs réseau/timeout/annulation étaient peu différenciés dans le client XHR. | Délai 25 s central, classes dédiées timeout/annulation, traduction générique et aucun message brut serveur affiché. |

Pas de retry automatique, cache de finance/messages, deduplication, modification du loader ou changement de navigation. Les impacts réels de démarrage, mémoire et FPS ne sont pas mesurés car `adb`/appareil manque. L’isolation serveur demeure P0 et ne peut être prouvée par les états UX du mobile.


## Phase 16.3 — UX Exercices et devoirs

Le parcours est accessible depuis Vie scolaire seulement pour Parent/Élève lorsque le flag l’autorise. États année/inscription absente, chargement, vide, erreur et pagination sont distincts. Le parent réutilise la sélection partagée; l’élève reste sur son dossier. Le statut provient du serveur. Les vérifications visuelles sur appareil restent à faire. Sans catalogue exhaustif de matières, options présentées comme progressives et non exhaustives.

## Phase 16.4 — Home et devoirs

La section devoirs est placée après le planning et avant l’assiduité, reprend les compteurs réels et les deux prochaines échéances au maximum. L’erreur de synthèse ne bloque pas les autres sections et propose un réessai local; des données valides du même élève restent affichées pendant un échec d’actualisation. La section est cachée si le module est désactivé ou aucun élève n’est sélectionné. Light/Dark et FR/EN passent par les composants/thèmes/i18n partagés; une validation visuelle réelle sur appareils reste requise.

## Synthèse finale des phases 14–16 — 14 décembre 2026

Implémentations des phases 14 et 16.1–16.4 documentées comme localement vérifiées; les parcours réels parent/élève, appareils, isolation API et publication n’ont pas été observés. La recette complète reste ouverte. Matrices : `docs/ACCESSIBILITY_REPORT.md`, `docs/RESPONSIVE_TEST_MATRIX.md`, `docs/RECETTE_FONCTIONNELLE.md`. Ne pas confondre tests de code et validation utilisateur.

## Phase 15.4.0 — harmonisation de marque verte (14 décembre 2026)

L’identité mobile, les assets, les tokens Light/Dark et les rapports sont mis à jour. Les contrôles locaux réussis : typecheck, 13 suites, Expo install-check, exports JavaScript Android/iOS. Expo Doctor reste à 17/18 (configuration native Expo non synchronisée); audit npm : 23 (0 critique, 2 élevés, 21 modérés). Aucun appareil ADB connecté; rendu natif Light/Dark non vérifié sur appareil. L’index Git comporte du staging partiel de fichiers de cette intervention, conservé après blocage du contrôle automatique sur une réinitialisation globale. Aucun commit/push/build/déploiement. Références : `docs/BRAND_HARMONIZATION_REPORT.md`, `docs/BRAND_ASSETS_INVENTORY.md`.
