# CampusFlow — Vérification globale des écrans

**Date : 14 décembre 2026**  
**Dépôt audité :** `C:\NDev\Projets\reactnative\manahij-app`
**Périmètre :** vérification statique des routes et composants, corrections reproductibles, suites automatisées et exports JavaScript. Aucun build EAS, changement backend, permission, rôle, API ou fonctionnalité désactivée.

## Résumé exécutif

- Routes déclarées recensées depuis `src/navigation/routes.ts` : accueil, enfants, finance, vie scolaire, emploi du temps, assiduité, apprentissages, devoirs, détail de devoir, transport, messages et profil.
- Écrans supplémentaires montés hors routes : restauration/splash, onboarding, authentification/configuration serveur et Menu. Les détails de paiement et de cours s’ouvrent en modales. Il n’existe pas de route autonome pour détail élève ou détail message.
- Défauts de thème corrigés : `AppHeader` ne recevait pas `darkMode`; l’état d’erreur dans Vie scolaire omettait ce prop; certaines couleurs restaient fixées sur Light dans Menu, Home, Login/Configuration et dans la couleur par défaut de `CampusIcon`.
- **14 suites automatisées réussies**, TypeScript et exports JS Android/iOS réussis.
- Aucun ADB, émulateur ou appareil n’est accessible par les variables d’environnement ni par le PATH de cette session. Les vérifications d’affichage réelles Light/Dark, FR/EN et responsive restent donc `BLOCKED`, et ne sont pas présentées comme réussies.
- Expo Doctor : 16/18. Échec de synchronisation app.json/dossiers natifs dans un projet non-CNG; contrôle React Native Directory indisponible à cause de la réponse réseau. `expo install --check` confirme les dépendances via la table locale seulement, réseau désactivé.

## Registre des écrans

Les statuts Light/Dark ci-dessous décrivent **la vérification visuelle sur appareil**. Les contrôles statiques de transmission du thème et les tests automatisés sont explicitement listés à part.

| Écran ou flux | Light | Dark | FR | EN | Responsive | Fonctionnel | Anomalie / correction | Vérification et statut final |
|---|---|---|---|---|---|---|---|---|
| Splash / restauration de session | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | BLOCKED | Aucun défaut visuel confirmé dans cette session | Configuration lue et TypeScript; transition native non ouverte. BLOCKED |
| Onboarding | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | BLOCKED | Prop de thème déjà obligatoire et transmis; aucune correction de design | Test thème + export; appareil absent. BLOCKED |
| Login | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:auth) | Placeholder de Configuration et icône de sécurité utilisaient des couleurs statiques; remplacées par les tokens actifs | TypeScript, tests auth/i18n/contraste, exports. E2E appareil BLOCKED |
| Accueil | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:home) | Icônes de cours et actions employaient l’alias Light; palette dynamique appliquée | Test thème, test Home, exports. E2E appareil BLOCKED |
| Mes enfants | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:navigation / test:theme) | `darkMode` omis au montage dans MobileApp; palette verte tokenisée et sous-titre redondant corrigés dans l’intervention précédente | TypeScript, contrastes, i18n, régression thème. E2E appareil BLOCKED |
| Détail élève | N/A | N/A | N/A | N/A | N/A | N/A | Pas de route dédiée; l’action ouvre le dossier financier | Non applicable comme écran autonome |
| Dossier financier / paiements | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:finance) | Aucune anomalie de mélange de thème confirmée statiquement | Tests finance et contraste; détail modal non ouvert. BLOCKED |
| Détail de paiement (BottomSheet) | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:finance) | Modale responsive codée; rendu clavier/zone système non testé | Composant présent dans StudentFinanceScreen; appareil absent. BLOCKED |
| Vie scolaire — accueil/services | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:school) | Chevron de service remplacé par le token secondaire; erreur de profil reçoit maintenant `darkMode` | Tests school/theme. E2E appareil BLOCKED |
| Emploi du temps | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:school) | Sélection et détail utilisent des palettes conditionnelles; aucun défaut additionnel confirmé par inspection | Suites school, contraste; modal non ouverte. BLOCKED |
| Assiduité / présences et absences | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:school) | État erreur du profil scolaire ne retombe plus en Light | Suite school et thème; E2E appareil BLOCKED |
| Notes et résultats | N/A | N/A | N/A | N/A | N/A | N/A | `MOBILE_FEATURES.grades` est désactivé (`false`) en configuration actuelle; non activé | Non testé/activé conformément aux restrictions |
| Exercices et devoirs | BLOCKED** | BLOCKED** | PASS* | PASS* | BLOCKED | PASS (test:homework) | Écran et détail existent; disponibilité conditionnée à l’environnement/feature flags | 81 assertions homework; aucun flag modifié. **Production désactivée; aperçu local dépend de la configuration.** |
| Détail d’un devoir | BLOCKED** | BLOCKED** | PASS* | PASS* | BLOCKED | PASS (test:homework) | Aucun changement métier; feature flag conservé | Test homework; aucun test UI appareil. BLOCKED |
| Transport scolaire | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | NOT RUN (parcours) | Accès protégé par permission; aucune permission modifiée | Code et navigation inspectés, aucun appel authentifié exécuté. BLOCKED |
| Messages | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:messages) | Aucune anomalie de thème supplémentaire confirmée | 33 assertions messages; E2E appareil BLOCKED |
| Détail d’un message | N/A | N/A | N/A | N/A | N/A | N/A | Pas de route dédiée au détail dans `AppRoute`; interactions restent dans Messages | Non applicable comme écran autonome |
| Notifications | N/A | N/A | N/A | N/A | BLOCKED | NOT RUN | Notifications système et badge existent, mais aucun écran Notifications déclaré | Code de permission/listener inspecté; appareil/API de push non testés |
| Profil / sécurité du compte | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:profile) | Icône de sécurité et sélection de champ utilisent maintenant la palette active | 27 assertions profil, typecheck. E2E appareil BLOCKED |
| Menu / apparence / langue | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | NOT RUN (interaction visuelle) | Valeurs de langue, choix radio et footer n’étaient pas tous adaptés au Dark; couleurs dérivées des tokens | Source inspectée et typecheck; clics Light/Dark non exécutés. BLOCKED |
| Paramètres / configuration du serveur | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:server-url) | Placeholder #94A3B8 et icône fixe remplacés par placeholder/success du thème | 8 assertions de sécurité URL et typecheck; écran non ouvert. BLOCKED |
| Header global | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:navigation) | Omission réelle de `darkMode` dans son montage corrigée; prop requise | Test régression + export. Pas de validation visuelle. BLOCKED |
| BottomNavigation | BLOCKED | BLOCKED | PASS* | PASS* | BLOCKED | PASS (test:navigation) | Prop `darkMode` rendue obligatoire; couleurs sélectionnées/inactives conditionnelles existantes conservées | Tests navigation/theme; appareil absent. BLOCKED |

`PASS*` signifie que la couverture i18n statique globale passe (`test:i18n`: 184 clés source inspectées; aucune correspondance FR manquante détectée selon les conventions du vérificateur). Ce n’est pas une relecture visuelle de chaque libellé dans chaque écran.

## Corrections réalisées

1. `src/app/MobileApp.tsx` — transmission de `darkMode` à `AppHeader`; la transmission à `StudentsScreen` reste explicite.
2. `src/components/AppHeader.tsx` — palette du Header reçoit le thème; les variantes réutilisables s’alignent sur la source centrale quand elles sont montées sans prop.
3. `src/components/SchoolProfileState.tsx` et `src/features/school/screens/SchoolScreen.tsx` — thème rendu obligatoire sur les états et transmis au cas d’erreur auparavant oublié.
4. `src/features/students/screens/StudentsScreen.tsx`, `src/features/school/screens/SchoolScreen.tsx`, `src/features/profile/screens/ProfileScreen.tsx`, `src/components/BottomNavigation.tsx` — props `darkMode` explicites et obligatoires, afin qu’un montage incomplet soit détecté par TypeScript.
5. `src/features/menu/screens/MenuScreen.tsx` — couleurs du texte de langue, du choix sélectionné et du footer dérivées des tokens; icônes raccordées au vert du thème.
6. `src/features/home/screens/HomeScreen.tsx`, `src/features/profile/screens/ProfileScreen.tsx`, `src/features/auth/screens/AuthenticationScreen.tsx`, `src/features/school/components/SchoolServiceCard.tsx` — suppression de plusieurs usages visuels directs de l’alias Light.
7. `src/components/CampusIcon.tsx` — couleur par défaut résolue depuis le thème global.
8. `src/components/AnimatedBrandBackground.tsx`, `src/components/AnimatedLoginWaveBackground.tsx`, `src/components/AppFooter.tsx` — thème requis à l’appel.
9. `src/app/verify-theme.cjs` et `package.json` — ajout de `test:theme` couvrant les montages et fallbacks des principaux écrans/composants.

Les bleus de statut/information/planning, les blancs utilisés sur boutons et surfaces de marque, et les couleurs sémantiques succès/erreur restent intentionnels. Aucun changement API, backend, permission, fonctionnalité ou flag n’a été effectué.

## Vérifications exécutées

| Vérification | Résultat |
|---|---|
| `npm run typecheck` | PASS |
| 13 suites existantes (API, URL, navigation, auth, home, school, finance, messages, profile, feedback, contrast, i18n, homework) | PASS — 13/13 |
| Nouvelle suite `npm run test:theme` | PASS — montages/fallbacks contrôlés |
| `npm run test:contrast` | PASS — seuils scriptés atteints pour les tokens contrôlés; ratios détaillés dans la sortie de commande |
| `npm run test:i18n` | PASS — 184 clés source inspectées, aucune clé littérale manquante détectée selon le vérificateur |
| `npx expo install --check` | PASS local; avertissement réseau désactivé, résultat de versions non vérifiable en ligne |
| `npx expo-doctor` | 16/18; 2 contrôles en échec décrits ci-dessous |
| `npx expo export --platform android` | PASS; bundle exporté dans `%TEMP%\campusflow-export-android-final` |
| `npx expo export --platform ios` | PASS; bundle exporté dans `%TEMP%\campusflow-export-ios-final` |
| `git diff --check` / `git diff --cached --check` | PASS; avertissements Git de conversion LF/CRLF uniquement |
| ADB / appareil | BLOCKED — `adb` absent du PATH, `ANDROID_HOME` et `ANDROID_SDK_ROOT` non définis dans cette session |

### Expo Doctor — anomalies restantes

- **Configuration native non synchronisée (FAIL)** : `android/` et `ios/` existent alors que `app.json` porte des propriétés Prebuild. Expo avertit que les propriétés `orientation`, `icon`, `splash`, `userInterfaceStyle`, `ios`, `android`, `plugins` et `androidStatusBar` ne seront pas synchronisées par EAS Build dans cette configuration. Aucun `prebuild` ni changement natif n’a été entrepris.
- **React Native Directory (BLOCKED)** : réponse serveur inattendue, réseau indisponible.

## Matrice responsive demandée

Les dimensions demandées sont recensées ici; elles n’ont pas été simulées dans un émulateur dans cette session. Les exports JS vérifient le bundling, pas le layout à ces tailles.

| Viewport | Visuel Light/Dark | Clavier et Safe Area | État |
|---|---|---|---|
| 320 × 568 | NOT RUN | NOT RUN | BLOCKED — appareil/simulateur absent |
| 360 × 640 | NOT RUN | NOT RUN | BLOCKED — appareil/simulateur absent |
| 390 × 844 | NOT RUN | NOT RUN | BLOCKED — appareil/simulateur absent |
| 430 × 932 | NOT RUN | NOT RUN | BLOCKED — appareil/simulateur absent |
| 768 × 1024 | NOT RUN | NOT RUN | BLOCKED — appareil/simulateur absent |
| 1024 × 1366 | NOT RUN | NOT RUN | BLOCKED — appareil/simulateur absent |

## Validations terrain restant nécessaires

- Rendre disponible un appareil/émulateur Android avec `adb` et une API de recette; exécuter les parcours Parent et Élève avec comptes fictifs.
- Sur Android et iOS, ouvrir chaque route déclarée, Menu, Configuration, modales de paiement/cours et onboarding; prendre captures Light/Dark en FR/EN.
- Vérifier les tailles de texte, clavier, Safe Areas, petits/grands formats et tablette; tester reduce motion et réseau coupé.
- Confirmer avec l’équipe de build la stratégie de synchronisation des dossiers natifs avant tout nouveau build EAS. Ne pas lancer de build ni publication dans le cadre de ce rapport.
- Notes et résultats restent désactivés par `MOBILE_FEATURES.grades=false`; ne pas activer pour la recette de production. Le suivi d’écriture devoirs reste conditionné par ses flags.

## Décision

**Validation statique et technique : PASS. Validation globale de l’application : BLOCKED / non clôturée.** La recette ne peut pas être déclarée visuellement complète tant que les scénarios appareil et la matrice responsive n’ont pas été exécutés. Les changements préexistants staged/unstaged ont été préservés; aucun commit, push, build EAS ou déploiement n’a été réalisé.
## Mise à jour chromatique Light/Dark — 15 décembre 2026

- Tokens centraux actualisés dans `src/theme/tokens.ts`. Les références principales sont Light `#F8FAFC`, `#FFFFFF`, `#047857`, `#E7F5EF`, `#0F172A`, `#475569`, `#64748B` et `#E2E8F0`. Dark utilise `#101827`, `#1B2638`, primaire interactif `#34D399`, surface primaire douce `#153D32`, textes `#F1F5F9` et `#CBD5E1`, placeholder `#94A3B8`, bordure `#334155` et header de marque vert `#047857`.
- Les variantes sémantiques Light de succès, avertissement et erreur ont été assombries pour atteindre les seuils de lecture sur leurs badges. Les couleurs information restent bleues.
- `src/theme.ts` aligne le header, Login, onboarding, calendrier scolaire, Finance, Messages et les éléments partagés sur les tokens de surface et de texte. `AppPrimitives` distingue le texte sombre des contrôles sélectionnés Dark du texte blanc des dégradés de marque.
- La carte d’erreur Login et la sélection de jour du calendrier consomment les couleurs sémantiques du thème. Les conversions Light/Dark reconnaissent le nouveau fond primaire doux.
- `test:contrast` vérifie texte principal/secondaire/muet sur fond, surfaces, placeholders sur les deux surfaces de saisie réelles, couleurs fonctionnelles sur les surfaces communes, badges sémantiques, contrôles sélectionnés, dégradés de marque et accents d’icônes des modules.
- `test:theme` vérifie les références chromatiques et le branchement global des modes. `test:i18n` est inclus dans les vérifications de non-régression.
- Les ratios automatisés atteignent les seuils sur les paires testées. Les mesures détaillées et les limites sont enregistrées dans `docs/DESIGN_SYSTEM.md`.
- Aucun test visuel réel n’a été effectué sur appareil. L’émulateur Android n’était pas disponible dans l’inventaire actif et la fenêtre Android Studio de gestion des appareils était minimisée. iOS n’était pas disponible. Light/Dark, FR/EN, grandes tailles de police, overlays et captures réelles restent `BLOCKED` pour la recette visuelle.

Les résultats automatisés ne valent pas une approbation visuelle terrain. Aucune API, règle métier, permission ou fonctionnalité n’a été modifiée. Aucun build, commit, push, déploiement ou publication n’a été réalisé.
- Le test i18n inspecte 184 libellés littéraux. Il a signalé Navigation scolaire, désormais traduit dans les dictionnaires FR/EN. Aucune clé littérale manquante n’est détectée selon les conventions actuelles du vérificateur.

Les bordures discrètes des cartes restent au token `border`. Les contrôles interactifs emploient `controlBorder` avec un contraste mesuré supérieur ou égal à 3:1 sur les surfaces de saisie testées. La localisation calendrier utilise désormais les tokens secondaires pour garder une lecture AA.

### Contrôle chromatique complémentaire

La seconde inspection a corrigé le premier plan du pictogramme de validation de l’état vide Messages en Dark Mode et le texte des badges rouges des services scolaires. `onAccent` et `onDanger` proviennent du thème et leurs contrastes sont assertés. Le badge rouge plein atteint 5,69:1 en Light et 5,84:1 en Dark. Les validations restent statiques; aucune capture de rendu appareil n’a été créée.

Les deux éléments décoratifs du header auparavant codés directement reprennent maintenant les couleurs de `getHeaderPalette`, ce qui garde le rendu lié au thème choisi. Aucun changement de géométrie ou d’animation n’a été apporté.

## Vérification finale du 15 décembre 2026

La compilation TypeScript et les tests automatisés du thème, des contrastes, i18n, navigation et modules ont réussi. Une observation unique de l’écran Accueil via Expo Go a été faite sur émulateur Android. La session déjà restaurée contenait des données réelles, la navigation a donc été interrompue. Cette observation ne constitue pas une validation complète des écrans, des deux thèmes, des langues, ni un test fonctionnel Parent/Élève. Les comptes fictifs de recette restent nécessaires. Aucun résultat iOS réel n’est disponible. Voir `FINAL_RELEASE_REPORT.md`.

## Correctif typographique et Accueil — 15 décembre 2026

- Cause des variations de titres : les cinq sections métier utilisaient AppSection, alors que Accès rapides et Emploi du temps avaient des styles locaux 18/23 avec poids 800, un sous-titre 10 dp et une icône dégradée 34 dp. Les poids 800/900 étaient réduits à 700, tandis que le système Android/iOS appliquait ses familles propres.
- Inter local est maintenant chargé avant le rendu principal, avec quatre faces explicites. Les contrôles Text, AppText, Login/Footer et les entrées de texte utilisent les faces de ces variantes. Aucune dépendance npm supplémentaire, aucun changement métier ou API.
- Les six titres de section utilisent AppSectionHeader. Liens standardisés sur le token primaire (Light #047857, Dark #34D399). Les cartes d’accès utilisent surface/bordure/texte du thème, ombres supprimées, minimum de hauteur et libellés non limités à deux lignes.
- Le sélecteur de profil ne répète plus « Choisir un profil scolaire » dans le sous-titre lorsque plusieurs profils sont proposés. L’action de sélection et la règle du choix automatique unique sont inchangées.
- Analyse devoirs : l’application appelle GET /api/v1/schools/{schoolId}/students/{enrollmentId}/homework/summary?year={yearId}. Le message vu correspond au code client qui normalise une réponse HTTP 404. La cause serveur exacte reste inconnue sans journaux/réponse de l’API de recette; aucun appel au serveur de production n’a été effectué, et aucune donnée vide artificielle n’a été montrée.
- Validation appareil et captures avant/après non réalisées dans cette intervention. Les exports JS ne sont pas des captures visuelles.

## Menu — uniformisation des icônes — 15 décembre 2026

Les liens de navigation, les entrées Langue/Mode et les deux actions de Compte utilisent la même bibliothèque CampusIcon et la même géométrie 40 × 40 dp, icône 20 dp, rayon 12 dp et écart 12 dp. Les couleurs fonctionnelles différentes par destination ont été retirées du Menu. Le vert primaire est utilisé pour les actions standard; la déconnexion garde ses tokens rouges dédiés. `test:profile` couvre les styles partagés, et `test:contrast` mesure le premier plan sur sa surface teintée. Les essais visuels réels Android/iOS en Light/Dark FR/EN n’ont pas été effectués.
