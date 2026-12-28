## Identité de marque — mise à jour Phase 15.4.0

La charte active est maintenant verte : #047857 / #065F46, accent #10B981, teinte douce #D1FAE5; Dark #101827, surfaces #1B2638, accent #34D399. Les bleus restent des accents sémantiques de fonctions (information, calendrier/transport, messagerie) et le rouge/orange gardent leurs sens erreur/avertissement. Cette mise à jour supersède les références bleues historiques ci-dessous. Rapport et ratios : docs/BRAND_HARMONIZATION_REPORT.md.

# Design System CampusFlow — React Native

## Source de référence

Les trois écrans Onboarding sont la référence graphique principale pour l’identité et le niveau de finition. Leurs sources sont `src/features/onboarding/screens/OnboardingScreen.tsx`, les composants `src/features/onboarding/components/` et `src/features/onboarding/styles/onboarding.styles.ts`. Ils ne doivent pas être modifiés lors de l’harmonisation des écrans métier. Le Menu reste une référence secondaire pour les listes et la navigation, et sa carte utilisateur partagée Menu/Profil a été comparée visuellement sur Android en Light et Dark.

## Tokens relevés

| Domaine | Light | Dark | Source / observation |
|---|---|---|---|
| Fond d’écran | #F3F7FC | #101827 | C.canvas et styles |
| Surface carte | #FFFFFF | #1B2638 ou variantes du thème | Menu et tokens Login |
| Texte principal | #0F2342 | #F1F5F9 | C.dark et palettes |
| Texte secondaire | #64748B | #A4B5CB / #B4C7E0 selon contexte | Menu et palettes |
| Bordure | #E2EAF5 | #344760 ou #2B3B51 selon composant | Tokens et palettes |
| Vert principal | #047857 → #065F46 | Accent #34D399 dans les composants sombres | tokens primary / accent |
| Header | #2563EB → #1E40AF | #1E3A5F → #172554 | getHeaderPalette, AppHeader, MenuOverlayHeader et StatusBar transparente |
| Carte utilisateur | #0869DB → #003DA5 | #1C3457 → #142238 | getMenuAccountPalette |
| Fond icône active | #EAF2FF | #243B5B | C.navActive et navActiveDark |
| Échelle typographique | 11, 12, 13, 14, 15, 17, 24, 28 px | Identique, couleurs adaptées | typography.size |
| Espacements | page 16, carte 16, section 22, élément 12 px | Identiques | spacing |
| Rayons | carte 20, contrôle 14, haut navigation 26 px | Identiques | radii |

Les valeurs spécifiques d’un contrôle ne doivent pas être remplacées mécaniquement si cela modifie sa densité ou sa fonction. Toute exception sera documentée dans les tokens du composant plutôt que recopiée dans plusieurs écrans.

## Langage visuel du Menu

- Header de marque vert, logo officiel C sur fond teal, nom blanc, sous-titre bleu clair, commandes translucides bordées; méta établissement/année sous une séparation légère.
- Fond gris bleuté uniforme, cartes blanches en Light et surfaces bleu ardoise en Dark.
- Carte de compte en dégradé, avatar circulaire à anneau fin et silhouette/photo, décor de cercles subtil, nom blanc et ligne établissement avec icône école.
- Entrées de liste dans une surface arrondie commune, séparateurs fins, tuile d’icône pastel avec couleur métier.
- Navigation basse blanche/bleu nuit, angles supérieurs arrondis, icône et libellé actifs dans une capsule pastel, badge Messages conservé.
- Ombres faibles, espacements réguliers, interaction de pression courte, sans animations décoratives permanentes.

## Extension Phase 04 — états de profil scolaire (10 décembre 2026)

`src/components/SchoolProfileState.tsx` réutilise `EmptyState` et `AppButton` pour conserver les mêmes surfaces, icônes, espacements et actions sur tous les parcours de profil. Ses variantes sont sémantiques : parent sans dossier, parent devant choisir un profil, élève sans dossier, dossier élève ambigu, rôle mobile non pris en charge, année absente et erreur réseau.

Le composant ne fabrique pas d’URL d’aide : il n’affiche le bouton d’assistance que si l’URL HTTPS officielle est présente et valide dans la configuration Expo. Les contenus français restent source de vérité et les clés correspondantes sont traduites dans `en.ts`. Il n’ajoute pas de palette distincte; les couleurs proviennent des composants et tokens partagés existants.

## Primitives déjà présentes

| Primitive | État code | Action design |
|---|---|---|
| AppHeader / BrandHeader | Présent | Considérer BrandHeader comme en-tête commun et supprimer les variantes redondantes progressivement |
| AppLayout | Présent | Vérifier tous les chemins d’écran et Safe Areas |
| BottomNavigation | Présent | Garder activeTab, uniformiser dimensions et couleurs avec Menu |
| CampusIcon | Présent | Étendre l’inventaire des usages, éliminer glyphes et couleurs incompatibles |
| UserProfileCard | Présent, Menu + Profil | Référence validée Android Light/Dark |
| Panel / Metric / ActivityRow | Présents dans Shared | Faire évoluer en surfaces/lignes accessibles et adaptées au thème |
| SkeletonBlock / SkeletonRows / SkeletonCard / SkeletonMetrics / SkeletonForm | Présents | Auditer usage, erreurs/vides et réduction d’animation par écran |
| EmptyState | Présent | Ajouter les états erreur/réessai si nécessaires sans dupliquer |
| AppAvatar | À mutualiser | Rechercher les avatars et initiales par écran |
| AppCard / AppSectionTitle / AppDivider | Ajoutés comme primitives dans Shared.tsx; Panel les compose et les utilise | Migrer les autres surfaces après audit de leurs variantes |
| AppButton / AppInput / AppSelect / AppBadge | À mutualiser | Inventorier états focus, disabled, error |
| AppModal / AppBottomSheet / AppErrorState | À vérifier dans le dépôt | Ne créer qu’après inventaire des modales existantes |

## Inventaire réel des surfaces

Le dépôt contient Onboarding, Login, Home, Menu, Profile, Students, School hub, Finance, Reports et StudentFinance. Settings est exporté depuis AuthenticationScreen.tsx. Le module School rend des sous-pages internes : hub, emploi du temps, messages, présences, notes/résultats et transport selon les permissions. Les écrans de détail ne sont pas supposés avant confirmation dans la navigation/API.

## Règles de validation par écran

La validation Light, Dark, Android et iOS reste indépendante pour chaque ligne de la checklist design de docs/TASKS.md. Un build réussi ne vaut pas validation visuelle. Aucun écran ne reçoit le statut Terminé avant vérification de son rendu et de son comportement; l’audit Android actuellement effectué couvre seulement Menu et Profil.

## Anomalies initiales à traiter

- theme.ts contient déjà une base commune, mais conserve un grand ensemble de styles écran-spécifiques et de nombreuses couleurs littérales.
- MenuScreen conserve des teintes d’icônes codées dans ses entrées; leur contraste Dark dépend de la résolution du fond.
- Plusieurs écrans et sous-pages partagent Shared.Panel; la cohérence de surface, contrôles et états doit être vérifiée écran par écran.
- AppHeader, BottomNavigation et la carte Menu/Profil existent déjà; les autres écrans doivent être contrôlés pour confirmer qu’ils passent tous par ces composants sans double header/navigation.
- AppCard, AppSectionTitle et AppDivider sont maintenant des primitives Shared; Panel les compose sans changement visuel intentionnel.
- La couverture visuelle iOS et le tour complet des écrans restent à réaliser.

## Progression

- Référence Menu : tokens relevés et documentés.
- Carte utilisateur : composant partagé, validé visuellement Menu/Profil sur Android Light et Dark.
- Reste : migration progressive des composants et écrans listés dans docs/TASKS.md, validation iOS, responsive et tests.

## Mise à jour — centralisation progressive (10 décembre 2026)

### Source de vérité

`src/theme/tokens.ts` expose maintenant les palettes sémantiques `colors.light` et `colors.dark`, `getThemeColors(darkMode)`, les espacements, rayons, gradients, ombres, durées d’animation, dimensions et règles responsives. Les anciens alias (`C`, `brandGradient`, etc.) restent disponibles pour éviter de casser les écrans non migrés. Le projet a déjà un mécanisme global de thème dans `theme.ts`; aucun deuxième ThemeProvider n’a été créé.

### Primitives partagées disponibles

`src/shared/components/AppPrimitives.tsx` fournit les primitives UI transversales; `src/shared/components/index.ts` est leur entrée publique. `Shared.tsx` conserve son API historique, `FinanceComponents.tsx` garde les assemblages métier finance, et les écrans/domaines conservent leurs compositions spécifiques. Les migrations sont progressives : chaque écran conserve ses règles et son identité et doit être revu visuellement avant validation.

### Footer commun

`src/components/AppFooter.tsx` possède les variantes `authentication` et `application`. La première affiche la politique de confidentialité (cliquable uniquement si une URL HTTPS valide est configurée) et un copyright à l’année courante. La seconde affiche le nom centralisé et la version installée, avec fallback `Constants.expoConfig?.version`. AuthenticationScreen et ProfileScreen utilisent ce composant.

### Compte dans Profil

Le Profil affiche désormais une section Account/Compte composée des primitives partagées, avec le lien de confidentialité et la déconnexion destructive. La déconnexion demande une confirmation avant d’appeler le callback de session existant. La logique de session et les API restent inchangées.

### Contrôles et limites constatées

- `npx tsc --noEmit` : réussi après ces changements.
- `npx expo install --check` : réussi, dépendances compatibles.
- `npx expo-doctor` : 16/18 contrôles réussis. Échecs restants : `android.usesCleartextTraffic` est un champ non reconnu dans `app.json`; la présence simultanée de répertoires natifs et de propriétés Prebuild signifie que certaines valeurs d’`app.json` ne sont pas synchronisées automatiquement. Ces points de configuration n’ont pas été modifiés dans cette tâche de design.
- Pas de script lint/test unitaire/E2E dans `package.json`.
- Aucun parcours visuel complet Light/Dark, FR/EN et iOS n’a été prétendu. Il reste à effectuer sur les appareils/émulateurs concernés.

## Phase 02 — fondations centralisées et migration ciblée (10 décembre 2026)

### Source de vérité et API

`src/theme/tokens.ts` est la source de vérité pour les couleurs sémantiques Light/Dark, les accents fonctionnels, les dimensions, les tailles d’icône/avatar, les contrôles, les espacements, les rayons, les gradients, les ombres, la typographie et les durées. `src/theme.ts` reste la façade de compatibilité : ses palettes de domaine et ses styles historiques sont conservés pour ne pas provoquer une migration générale à risque. Les consommateurs peuvent importer depuis `@/theme`.

```ts
import { getFeatureColors, getThemeColors, spacing } from '@/theme';

const surface = getThemeColors(darkMode);
const icon = getFeatureColors('finance', darkMode);
const sectionGap = spacing.section; // 24 dp; 16 dp sur écran compact
```

Les palettes `featureColors` couvrent l’accueil, le planning, les notes, les présences, les élèves, les finances, le transport, les messages, la vie scolaire et le profil. Chaque fonction fournit un premier plan et un fond adapté au thème. Les écrans migrés n’effectuent plus de conversion de pastels à partir d’une couleur Light arbitraire.

### Règles géométriques

| Règle | Token | Valeur |
|---|---|---:|
| Gouttière téléphone | `spacing.page` / `responsiveMetrics().pageGutter` | 16 dp; 24 dp sur tablette |
| Espace entre cartes | `spacing.cardGap` | 12 dp |
| Espace entre sections | `spacing.section` | 24 dp; `spacing.sectionCompact` = 16 dp |
| Rayon carte / contrôle | `radii.card` / `radii.control` | 20 / 14 dp |
| Cible tactile | `dimensions.standardTouchTarget` | 44 dp minimum |
| Tailles icône | `iconSizes.xs…xxl` | 14, 16, 18, 20, 24, 28 dp |
| Tailles avatar | `avatarSizes.sm…xxl` | 32, 40, 48, 56, 64 dp |
| Champs et boutons | `controlHeights` | 40–56 dp selon le rôle |

Les largeurs restent calculées par les composants responsives; les tokens de hauteur ne justifient pas une hauteur fixe de page. Les marges compactes gardent 16 dp sur le bord de page. La taille du texte système et `fontScale` ne doivent pas être neutralisés.

### Typographie, surfaces et motion

`typography.variants` donne les styles de titre de page, titre de section, titre de carte, texte courant, texte fort et légende; les anciennes propriétés `size`, `lineHeight`, `weight` et la famille native restent disponibles. `borderWidths`, `shadows`, `gradients` et `animations` centralisent les valeurs communes sans imposer une nouvelle animation aux écrans qui n’en ont pas. Les écrans qui honorent Reduce Motion continuent de contrôler leur exécution localement.

### Migration réalisée pendant cette phase

- Les accès rapides de `HomeScreen` et la navigation de `MenuScreen` utilisent les mêmes accents fonctionnels Light/Dark.
- `getSchoolPalette` fournit les couleurs de calendrier et de statuts; les statistiques de présence ne redéfinissent plus leurs teintes dans le screen.
- Les composants Élèves (recherche, cartes, états vides et résumé) lisent leurs couleurs depuis `getStudentsPalette`.
- `SchoolProfileCard` conserve son rendu en dégradé mais obtient ses couleurs typographiques, son avatar et ses chips depuis `getMenuAccountPalette`.
- `ProfileScreen` consomme la palette sémantique pour les champs et les retours de validation.
- La bannière de `StudentFinanceScreen` lit ses accents translucides depuis `getFinancePalette`.
- Les alias historiques (`C`, styles globaux et transformations Light/Dark) ne sont pas supprimés.

### Contraste vérifié

Rapports WCAG calculés avec la formule sRGB pour les combinaisons texte/surface : Light texte principal/fond **15,33:1**, Light texte secondaire/fond **4,55:1**, Dark texte principal/fond **17,61:1**, Dark texte secondaire/fond **10,50:1**; sur les surfaces de carte, texte principal Light **16,03:1** et Dark **15,79:1**. Tous atteignent 4,5:1 pour le texte courant. Les accents d’icône ont également été vérifiés à 3:1 sur leur pastel : Présence et Finances Light ont été légèrement assombris à **3,97:1** et **3,61:1**; les autres accents fonctionnels mesurés atteignent au moins 3:1 en Light et Dark. Ces rapports ne remplacent pas l’inspection des gradients, des images ou de captures sur appareil.

### Mesure reproductible des couleurs littérales

Commande identique avant/après, depuis la racine du dépôt :

```powershell
rg -n '#[0-9A-Fa-f]{3,8}\b|rgba\(' src/components src/features -g '*.ts' -g '*.tsx'
```

| Mesure | Avant | Après |
|---|---:|---:|
| Lignes contenant un littéral de couleur | 138 | 30 |
| Occurrences trouvées | 208 | 44 |

La méthode inspecte les composants et screens TS/TSX, pas les palettes de `src/theme.ts`, les tokens, les assets ou le natif. L’estimation d’environ 259 lignes consignée dans le premier audit était approximative et ne correspondait pas à cette commande reproductible. Les lignes restantes incluent des blancs sur surfaces de marque, alphas décoratifs, illustrations et styles de screens non migrés; ces modules seront migrés avec contrôle visuel à leur phase UI plutôt que par remplacement aveugle.

### Revue UI avant livraison

- Consommer `getThemeColors` ou une palette de domaine; ne pas réutiliser tel quel un pastel Light en Dark.
- Garder la gouttière téléphone à 16 dp, les gaps entre cartes à 12 dp et un rythme de section adapté; documenter une exception liée à une grille ou à la zone système.
- Contrôler la hiérarchie typographique, le contenu long FR/EN, `fontScale`, les petits téléphones et les tablettes.
- Vérifier surface, bordure et états chargement/vide/erreur/focus/disabled.
- Vérifier contraste, libellés accessibles, cibles tactiles et Reduce Motion si une animation existe.
- Ne pas modifier API, permissions, règles métier, routes ou rôles sous couvert d’une correction visuelle.

### Vérifications et limites de la Phase 02

- `npx tsc --noEmit` : réussi après le dernier changement.
- `npx expo install --check` : dépendances conformes à la carte locale; réseau désactivé, validation distante non fiable.
- `npx expo-doctor` : 15/18. Alertes : `android.usesCleartextTraffic` n’est pas admis dans `app.json`, propriétés Prebuild et dossiers natifs coexistent, et le contrôle React Native Directory a reçu une réponse serveur inattendue. Aucun fichier de configuration native n’a été modifié.
- `git diff --check` : réussi; avertissements Git de conversion LF/CRLF seulement.
- Aucun lint/test unitaire/E2E n’est déclaré. Aucun appareil/émulateur n’a été vérifié pendant cette passe; les rapports de contraste sont calculés, pas visuellement inspectés.

## Phase 03 — composants UI réutilisables (10 décembre 2026)

### Inventaire et règle d’architecture

Avant cette phase, `AppPrimitives.tsx` exportait 10 composants transversaux; après, il en exporte 15. La Phase 03 ajoute cinq primitives utiles à des structures répétées : `AppPasswordInput`, `AppSearchInput`, `AppTabs`, `AppChip` et `AppSection`. `AppSectionTitle` existant est conservé. Aucune dépendance n’a été ajoutée.

Avant d’introduire une primitive, vérifier l’entrée publique `@/shared/components`, puis `src/components/Shared.tsx` et les composants locaux de domaine. Garder les panneaux/indicateurs finance dans `FinanceComponents.tsx`, les états vides/skeletons dans leurs modules, et les compositions métier dans leur feature.

### Catalogue des composants UI

| Composant | Responsabilité / emplacement | Propriétés et variantes principales | Dimensions / états | Tokens et accessibilité | Consommateurs / exemple |
|---|---|---|---|---|---|
| `AppText` | Typographie commune; `AppPrimitives.tsx` | Props natives `Text`, `variant`, `tone` ou `color`, `darkMode`, `style`; variantes `display`, `pageTitle`, `sectionTitle`, `cardTitle`, `body`, `bodyMedium`, `label`, `caption`, `footer`, `badge` et aliases `typography.size` | `allowFontScaling` actif par défaut; style caller autorisé | `typography.variants`, `typography.size`, famille; tons primary/secondary/muted/success/warning/danger/info/inverse; propriétés natives préservées | Interne aux primitives et lignes finance. `<AppText variant="body" tone="secondary">…</AppText>` |
| `AppButton` | Action standard | `label` ou alias `title`, `onPress`, `variant`, `size`, `loading`, `disabled`, `fullWidth`, icônes gauche/droite, `gradientColors`, label/style | primary/secondary/outline/ghost/danger; small/medium/large; l’état busy désactive l’action et garde la largeur | `controlHeights`, `radii`, `spacing`, `gradients`, palette; rôle/state/accessibility label et hint | Profil — modifier le mot de passe. `<AppButton label="Enregistrer" onPress={save} loading={busy} />` |
| `AppInput` | Champ contrôlé | `label`, `placeholder`, `value`, `onChangeText`, icône/accessoires, `error`, `helperText`, `required`, disabled/readOnly/focus, props natives TextInput | Hauteur minimale 52 dp; états focus/erreur/inactif; styles de groupe/champ/label | `controlHeights.input`, `radii.control`, surface/border/focus/danger; label accessible, messages explicites; autofill et props sécurité transmis | Base de `AppPasswordInput`; disponible aux autres formulaires |
| `AppPasswordInput` | Champ protégé avec bascule visibilité | Props utiles d’AppInput, `visibleLabel`, `hiddenLabel` traduits | Même hauteur que AppInput; bascule sans démonter le TextInput | Réutilise `AppIconButton`; conserve `autoComplete`, `textContentType`, focus et `secureTextEntry` | Profil — mot de passe actuel, nouveau et confirmation |
| `AppCard` | Surface commune | `variant`, `padding`, thème, `onPress`, `disabled`, option couleurs de gradient | default/outlined/elevated/gradient/interactive; padding none/compact/standard/comfortable; aucune hauteur forcée | Couleurs, rayon, espacements, ombres et gradients centralisés | Profil et panneaux finance; cartes Home/scolaires restent spécialisées |
| `AppListItem` | Ligne d’information/navigation | Icône/avatar, titre/sous-titre, badge, valeur/trailing, chevron, action, destructif, disabled/selected | Hauteur minimale 56 dp, surcharge possible; chevron seulement si action ou demande explicite | Palette sémantique; zone tactile et rôles/états accessibles; sans callback la ligne est informative | Menu et section Compte du Profil |
| `AppIconButton` | Action représentée uniquement par une icône | Icône, label, action, variante, taille, disabled | 36/44/52 dp; default/primary/ghost/danger | Tailles d’icône/contrôle, palette, label accessible obligatoire | Bascule œil de `AppPasswordInput` |
| `AppAvatar` | Image et fallback | `uri` ou `source`, taille, icône, nom, fallback icon/initials, couleurs | Image en erreur retourne au fallback; icône par défaut; initials uniquement sur demande | Couleurs du thème; taille circulaire; rôle image et label accessible | `UserProfileCard` et `StudentCard`; cartes scolaires gardent leur composition |
| `AppBadge` | Compteur ou statut texte | Ton success/warning/danger/info/neutral; subtle/solid; compact; label accessible | Variante compacte 22 dp; libellé visible transmis par l’appelant | Fonds sémantiques; rôle texte accessible, le statut ne repose pas uniquement sur la couleur | Compteur de messages non lus dans Menu |
| `AppDivider` | Séparateur | Horizontal/vertical, style optionnel | Épaisseur hairline native | Couleur `divider`; non accessible | Composants de groupe et Profile |
| `AppSectionTitle` / `AppSection` | Titre simple ou en-tête avec description/icône/action et contenu | Titre, description optionnelle, icône/action; enfants | Pas de hauteur forcée; rythme via spacing | Typographie et couleurs sémantiques | AppSectionTitle est utilisé dans Profil et panneaux finance. Les entêtes avec compteur ou action particulière restent locaux. |
| `AppSearchInput` | Champ recherche avec effacement | Valeur/callback, placeholder, labels accessibles, couleurs/styles, props TextInput | Hauteur 52 dp; focus visible; action effacer uniquement si texte présent | Surface/bordure/accent du thème; labels d’accessibilité | `StudentSearchBar` conserve textes et filtre métier |
| `AppTabs` | Contrôle à sélection unique | Items key/label, valeur, callback, disabled, `reduceMotion`, styles | Mesure la largeur et déplace un indicateur animé | Palette surface/border/primary, durée centralisée; `tablist`/`tab`, selected/disabled | `MessageFilters` traduit les labels et garde sa valeur métier |
| `AppChip` | Étiquette ou choix compact | Label, icône, selected, action facultative, disabled | Taille minimale 40 dp; statique sans callback | Palette du thème et état accessible | Disponible aux filtres/choix; chips dégradés restent spécialisés |

`src/shared/components/index.ts` est la porte d’entrée des primitives et de leurs types publics. Les exports historiques de `FinanceComponents.tsx` et `Shared.tsx` restent maintenus pour compatibilité.

### Migrations et responsabilités

| Screen / module | Migration | Comportement métier préservé |
|---|---|---|
| Profil | champs password → `AppPasswordInput`; bouton password → `AppButton`; listes et surface déjà partagées | validations, messages, callback, autofill, changement de mot de passe et gradients actif/disabled inchangés |
| Menu | lignes → `AppListItem`; badge → `AppBadge`; avatar → `AppAvatar` via `UserProfileCard` | destinations, état actif accessible sans nouvelle apparence, badge non lus dynamique et translations inchangés |
| Élèves | recherche → `AppSearchInput`; avatar de carte → `AppAvatar` | filtre et callbacks identiques; carte et animation métier conservées |
| Messages | `MessageFilters` adapte `AppTabs` | choix Tous/Non lus, traductions, dimensions, état disabled et animation conservés; Reduce Motion respecté |
| Finances/Rapports | `Panel`, `Metric`, `ActivityRow` dans `FinanceComponents` | assemblages métier maintenus; tons/icônes suivent le thème actif |

`AppFooter` est déjà partagé entre Authentification et Profil; aucun second footer n’a été créé. `CampusIcon`, `EmptyState`, les Skeletons et `SchoolProfileCard` ont été réutilisés sans duplication. Les champs Login restent une composition spécialisée à cause de son focus/animation de maquette; une migration y serait contrôlée visuellement séparément.

### Rapport de réalisation

- Primitives `AppPrimitives.tsx` : **10 → 15** (+5 : AppPasswordInput, AppSearchInput, AppTabs, AppChip, AppSection).
- Screens migrés directement ou via composants partagés : **6** (Profil, Menu, Élèves, Messages, Finances, Rapports).
- Structures locales remplacées par primitives : champ password Profil, recherche Élèves, filtre Messages; aucune règle métier n’a bougé.
- Nouveaux fichiers : `src/shared/components/index.ts`. Composants créés : 5. Fichiers supprimés : 0. Dépendances ajoutées : 0.
- Mesure des couleurs littérales après migration, même commande et même périmètre que Phase 02 : **30 lignes / 44 occurrences**; soit aucun nouvel ajout mesuré. Voir mesure au-dessus pour la référence 138/208.
- Pas de changement API, permissions, routes, rôles, feature flags, finances, natif ou signature Android.

### Vérifications et limites Phase 03

- `npx tsc --noEmit` : réussi.
- `git diff --check` : réussi; avertissements de conversion LF/CRLF seulement.
- `npx expo install --check` : dépendances à jour, aucune installation.
- `npx expo-doctor` : **16/18**; deux problèmes préexistants documentés : `android.usesCleartextTraffic` non valide dans `app.json` et coexistence dossiers natifs/propriétés Prebuild à synchroniser. Aucun changement de configuration native.
- `npx expo export --platform android` : réussi, 1009 modules; `npx expo export --platform ios` : réussi, 1009 modules. Sorties isolées dans `.expo/phase03-export-*`; le `dist/` préexistant n’a pas été touché.
- Pas de rendu visuel sur appareil/émulateur; vérification Light/Dark et FR/EN réelle reste ouverte. Aucun test UI unitaire/E2E n’est disponible dans les scripts actuels.

## Navigation et en-têtes — Phase 05 (10 décembre 2026)

- BOTTOM_NAVIGATION_ITEMS et MENU_NAVIGATION_ITEMS sont les sources des destinations affichées.
- L’onglet actif découle de la route réelle. Finance reste neutre; les pages emploi du temps, présence, notes et transport sélectionnent Vie scolaire.
- PageHeader réutilise les couleurs et la typographie sémantiques, avec un bouton Retour de 42 dp et une icône d’action optionnelle.
- Accueil et la racine Vie scolaire gardent leurs titres internes; les autres destinations utilisent l’en-tête partagé.

## Login et session — adoption des primitives (Phase 06)

Le Login utilise `AppInput` pour identifiant/mot de passe, `AppIconButton` pour afficher/masquer et `AppButton` pour se connecter, avec `AppFooter` pour confidentialité et copyright. La carte et l’arrière-plan restent spécialisés afin de préserver la maquette validée. Les libellés/erreurs passent par les traductions centralisées; disabled/busy sont exposés à l’accessibilité, les composants natifs conservent l’agrandissement de police et les animations de pression du Login respectent Reduce Motion.

Le champ identifiant accepte e-mail, nom d’utilisateur ou identifiant scolaire, sans validation email arbitraire. Le mot de passe n’est ni transformé ni persisté. Les erreurs de champ sont annoncées par AppInput. Le thème, le clavier, l’autofill et le contraste restent à valider visuellement sur appareils; un export Metro seul ne vaut pas validation visuelle.

## Phase 07 — Tableau de bord accueil

Le tableau de bord réutilise les sections, cartes, badges, listes et skeletons partagés. La grille d’accès rapide passe à une colonne sur les très petits écrans, deux sur téléphone et trois sur tablette. Les blocs financiers et d’assiduité dépendent du profil élève sélectionné; les messages restent visibles indépendamment. L’aperçu hebdomadaire affiche les jours récurrents et les heures localisées, sans les présenter comme des cours du jour.

Les chargements de l’emploi du temps, des messages, de l’assiduité et des finances sont indépendants. En actualisation, les données existantes restent visibles; une erreur est affichée dans sa carte avec une action Réessayer ciblée. Une erreur sans données montre son état propre au lieu d’un montant nul ou d’une liste vide ambiguë. Les indicateurs d’assiduité distinguent les absences justifiées et non justifiées avec les tons sémantiques partagés.

### Source globale Light/Dark — correctif Phase 06

`MobileApp` est la source de vérité React du thème (`darkMode`). Il restaure la préférence locale `STORAGE_KEYS.darkMode`; en son absence il suit Appearance. Tout choix explicite est persisté et prioritaire sur le système. Le Login et l’onboarding reçoivent ce même booléen comme prop obligatoire; aucun écran ne choisit un thème Light par défaut. Le StatusBar pendant la restauration suit aussi le thème courant. Les styles partagés historiques consultent le cache dérivé de thème de `theme.ts`; ce cache n’est pas une seconde préférence.

## Phase 08 — application des composants scolaires

- Les sous-pages planning/assiduité réutilisent la carte `SchoolProfileCard`; le parent conserve le sélecteur global, l’élève utilise sa variante propre.
- Sélecteur jour et calendrier mensuel conservent les couleurs sémantiques du `SchoolPalette`; les événements ont libellé et icône en complément de la couleur.
- Filtres, mois, indicateurs et BottomSheet utilisent les surfaces/bordures/couleurs existantes en Light/Dark; aucun thème parallèle créé.
- Les états de chargement, vide et erreur sont séparés par service; seuls les contenus en chargement montrent des Skeletons.

## Consolidation Phase 08.1 — états et interactions scolaires

- Pendant une actualisation, conserver le contenu existant de la même portée et présenter l’erreur/reprise dans le bloc concerné.
- Réserver le skeleton au chargement initial sans données; après une réponse valide vide, utiliser un état vide dédié.
- Le détail d’un cours s’affiche dans un BottomSheet scrollable, avec retour Android, Safe Area, fermeture au changement de profil scolaire et respect de la réduction des animations.
- Les commandes de sélection et reprise respectent une zone tactile minimale de 44 dp; les palettes et composants partagés restent la source des couleurs.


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
## Phase 10 — Messages

- Cartes, filtres, recherche, liste, pagination, erreurs et état vide utilisent les couleurs de la palette Messages dépendante du thème existante; l’écran conserve les composants partagés de recherche, skeleton, tabs et état vide.
- Un message doit afficher uniquement les champs disponibles de l’API. Ne pas inventer d’expéditeur individuel, de date/heure manquante, d’état lu côté client ou d’action absente du contrat.
- Les compteurs de navigation utilisent `formatBadgeCount`: zéro n’est pas rendu, 1 à 99 reste exact, au-dessus de 99 devient `99+`. Le nom d’accessibilité conserve le total exact.
- La recherche est locale aux résultats paginés déjà téléchargés et sa limite doit rester visible.

## Phase 11 — Profil

- Le screen emploie `AppSectionTitle`, `AppCard`, `AppListItem`, `AppDivider`, `UserProfileCard` et `AppFooter`; aucun style de thème parallèle n’est ajouté pour les informations personnelles.
- Rôle issu du profil autorisé; e-mail seulement si non vide; aucun téléphone/identifiant/avatar/photo fictif. Avatar/photo restent gérés par `UserProfileCard` et `AppAvatar` avec fallback icône.
- La carte partagée conserve son dégradé Menu en modes Light/Dark. Les panneaux et icônes utilisent les tokens sémantiques des composants; l’action destructive utilise le ton danger.
- Account a exactement deux lignes : Privacy Policy (chevron uniquement si URL valide) et Log out (danger). Le changement de mot de passe existant reste séparé.
- Footer `CampusFlow V{version}` centré, `textSecondary`, style 12 dp/500 et marge issue du composant partagé; version native puis Expo, sans constante dans le screen.
## Phase 12 — Skeletons et retours visuels

- **Couleurs :** getLoadingPalette() alimente Skeleton/Shimmer; getThemeColors() alimente Empty/Error. Pas de couleur sémantique codée dans un écran.
- **Mouvement :** valeurs centralisées, cycle Shimmer 1 600 ms et fade 180 ms. Un seul MotionPreferenceProvider lit Reduce Motion; les Skeletons restent statiques si activé.
- **Chargement :** Skeleton uniquement en attente réelle; conserver le contenu en actualisation; réponse vide vers EmptyState; erreur vers AppErrorState; retry exécute la callback réelle.
- **Hors connexion :** variante réservée à une preuve fiable. Un 403 reste un refus d’accès; un 401 suit le handler de session.
- **Accessibilité :** Skeletons décoratifs masqués individuellement; loading annonce busy; erreurs et actions sont accessibles.
Validation complémentaire : exports Expo JavaScript Android/iOS réussis (1 020 modules chacun), sans revendiquer un build natif.

## Phase 13 — impacts du design system

Aucun changement visuel ni token de thème n’a été fait en Phase 13. Les états d’erreur continuent d’utiliser `errorMessage` (statuts serveur traduits) et les écrans gardent leurs squelettes, thèmes et layouts. La nouvelle classe timeout passe par le même traducteur; les messages de validation API bruts ne sont pas directement rendus par les écrans. Les résultats performance/sécurité figurent dans `PERFORMANCE_REPORT.md` et `SECURITY_AUDIT.md`.


## Homework

Homework réutilise AppText, AppCard, AppButton, AppInput, AppBadge, AppSection, CampusIcon, EmptyState, feedback states et skeletons communs. Aucun token de couleur nouveau. Les statuts réutilisent les tons sémantiques success/warning/danger et un libellé textuel.

## Résumé devoirs — Phase 16.4

HomeworkSummaryCard mutualise les métriques (tons sémantiques), les lignes de prochaines échéances, les badges de statut, les icônes CampusIcon et le formatage des dates scolaires. Il utilise AppCard/AppText/AppBadge/AppDivider et les tokens getThemeColors, spacing, sans couleur hexadécimale propre au module. La variante Home limite l’aperçu à deux éléments, sans hauteur fixe; les libellés de matière et de date peuvent s’étendre.

## État global et validations responsive/accessibilité — 14 décembre 2026

Les tokens de contraste vérifiés atteignent les seuils sur les paires listées dans `docs/ACCESSIBILITY_REPORT.md`. Les composites/overlays et tailles de cible nécessitent une inspection appareil; la matrice de validation est dans `docs/RESPONSIVE_TEST_MATRIX.md`. Les rapports ne certifient pas les tests VoiceOver/TalkBack ou rendu physique.

## Phase 15.4.0 — harmonisation de marque verte (14 décembre 2026)

- Tokens, composants partagés, surfaces Light/Dark, gradients d’action, Header, Login, onboarding, navigation et couleurs natives harmonisés sur le favicon local vert. Bleu conservé pour les fonctions informatives et certains modules métier; rouge/orange restent sémantiques.
- Icônes Expo/Android, splash Dark/Light, wordmark et illustrations onboarding mis à jour. `expo-splash-screen` ajouté selon la compatibilité SDK 54.
- Contraste calculé depuis les tokens et asserté avec `test:contrast`; détail dans `docs/BRAND_HARMONIZATION_REPORT.md`. Inventaire et références dans `docs/BRAND_ASSETS_INVENTORY.md`.
- Aucune logique métier/API/permission/feature flag, aucun ID/version natif, aucun backend touché. Pas de prebuild, build cloud, commit, push ou déploiement.
- État terrain : aucun ADB/device connecté; captures Light/Dark et rendu natif restent à exécuter. Phase 15.4 mise en pause jusqu’à validation utilisateur de cette identité.
## Harmonie chromatique Light et Dark — 15 décembre 2026

### Tokens de référence

- Light utilise `#F8FAFC` pour le fond, `#FFFFFF` pour les surfaces, `#047857` pour la marque, `#065F46` pour sa variante foncée et `#E7F5EF` pour le fond primaire doux. Le texte principal est `#0F172A`, le secondaire `#475569`, le placeholder `#64748B` et la bordure `#E2E8F0`.
- Dark utilise `#101827` pour le fond, `#1B2638` pour les surfaces et `#047857` / `#065F46` pour le header de marque. Les actions primaires sont `#34D399` avec `#153D32` en fond doux. Les textes sont `#F1F5F9` et `#CBD5E1`, le placeholder est `#94A3B8` et la bordure `#334155`.
- Les couleurs informatives restent bleues. Les statuts de succès, avertissement et erreur gardent leurs familles vert, ambre et rouge. Le vert de marque n’est pas appliqué à tous les titres ni à toutes les cartes.
- Les neutres partagés et les couleurs fonctionnelles sont définis dans `src/theme/tokens.ts`. Les palettes d’écran réutilisent ces références. Les fonds de marque et les illustrations conservent leurs teintes décoratives dédiées.

### Accessibilité mesurée

Les ratios sont calculés par `npm run test:contrast` à partir des tokens réellement déclarés. Les seuils appliqués sont 4,5:1 pour le texte standard et les libellés de badge, 3:1 pour les indicateurs graphiques et icônes.

- Light texte principal sur fond et surface 17,06:1 et 17,85:1. Texte secondaire 7,24:1 et 7,58:1. Placeholder sur fond d’entrée 4,55:1 et sur la surface de recherche 4,76:1.
- Dark texte principal sur fond et surface 16,22:1 et 13,88:1. Texte secondaire 11,97:1 et 10,24:1. Placeholder sur fond d’entrée 6,37:1 et sur surface de recherche 5,93:1.
- Bouton de marque avec texte blanc, contraste minimal des dégradés vérifiés 5,48:1. Contraste du texte sombre des contrôles sélectionnés Dark sur le primaire `#34D399`, 7,69:1.
- Header Dark sur le fond de marque #047857, texte secondaire #D1FAE5 à 4,84:1 et icône accent #A7F3D0 à 4,28:1. L’icône dépasse le seuil non textuel de 3:1.
- Paires de badges Light succès, avertissement, erreur et information entre 4,63:1 et 5,15:1. Paires Dark entre 4,81:1 et 8,51:1.
- Accents fonctionnels d’icônes sur leurs fonds teintés Light entre 3,61:1 et 6,44:1, Dark entre 5,49:1 et 7,89:1.

Ces mesures couvrent les couleurs opaques des tokens. Elles ne certifient pas les composites d’opacité, le rendu des ombres, l’apparence des bordures sur chaque écran ni la perception en conditions réelles.

### Corrections apportées

- Les références Light et Dark du Design System ont été alignées sur les valeurs validées. Le vert pâle Light a été remplacé par `#E7F5EF`, les neutres de texte et la bordure Dark ont été normalisés.
- Les couleurs de texte des contrôles sélectionnés utilisent un contraste spécifique au mode. Le texte des dégradés de marque conserve un token blanc indépendant.
- Les couleurs de réussite, avertissement et erreur Light ont été légèrement assombries afin que les badges et icônes restent lisibles sur leurs surfaces teintées.
- Les palettes du header, Login, onboarding, calendrier scolaire, états d’erreur et navigation réutilisent davantage les tokens sémantiques.
- Les accents propres aux modules calendrier, notes, assiduité, finance, transport, messages, scolarité et profil sont conservés. Leur usage reste lié à leur fonction et leur contraste graphique est asserté.

### Validation visuelle

L’inspection des palettes et composants dans le code est terminée. Aucun émulateur ni appareil iOS/Android utilisable n’a été exposé à cette session. Une comparaison visuelle réelle des écrans avant/après, y compris les modes Light/Dark, les tailles de texte et les superpositions, reste à exécuter sur appareils. Les captures ne sont pas déclarées disponibles.


### Bordures des contrôles

La bordure générale reste douce pour les cartes et séparateurs. Les champs, filtres, onglets, puces et boutons contour utilisent un token `controlBorder` distinct pour délimiter clairement les éléments interactifs. Light emploie `#718096`, Dark `#64748B`. Les ratios minimums calculés sur les surfaces de saisie sont respectivement 3,84:1 et 3,43:1. Sur une surface standard, ils sont 4,02:1 et 3,20:1. La couleur principale `border` de référence reste dédiée aux cartes et séparateurs.

### Premiers plans fonctionnels — correction complémentaire

Une inspection supplémentaire des états visibles a trouvé un pictogramme de validation blanc placé sur l’accent vert du thème Dark. Le message vide utilise maintenant `onAccent`, dérivé du premier plan primaire du thème. Le badge de notification rouge des services scolaires utilise `onDanger`, avec un premier plan distinct pour le rouge lumineux Dark. Les ratios des badges rouges pleins sont de 5,69:1 en Light et 5,84:1 en Dark. Le test vérifie désormais le premier plan propre au badge rouge.

Le pictogramme blanc précédemment corrigé utilise un contraste de 5,48:1 en Light et 7,69:1 en Dark sur son cercle d’accent. L’onde avant du header et son halo reprennent maintenant les valeurs de palette du thème, sans modifier les dimensions ni le mouvement.

## Typographie globale Inter — 15 décembre 2026

La famille de plateforme System sur iOS et sans-serif sur Android variait selon le système. Quatre fontes Inter locales ont été ajoutées dans assets/fonts et chargées via expo-font à la racine avant l’interface, le splash natif restant visible pendant le chargement. Les faces enregistrées sont Regular 400, Medium 500, SemiBold 600 et Bold 700. Les anciennes graisses 800/900 du code sont rabattues sur le vrai fichier Bold au lieu d’être simulées. La notice OFL est incluse à côté des fontes. [Licence officielle Inter](https://raw.githubusercontent.com/rsms/inter/master/LICENSE.txt).

L’échelle typographique centralise notamment titre d’écran 24/32 600, titre de section 18/24 600, titre de carte 16/22 500, corps 14/20 400, sous-titre 13/18 400, légende 12/16 400, action 13/18 500, bouton 14/20 600, badge 12/16 500, libellé de tuile 13/18 500, montant 18/24 600 et navigation 12/16 500. Les composants Text localisés et AppText choisissent la face exacte selon le poids et continuent à respecter l’agrandissement du système. Les entrées utilisent Regular.

AppSectionHeader est commun à Accès rapides, Emploi du temps, devoirs, assiduité, situation financière et messages. Il partage le titre 18/24, la ligne de description 12/16, le pictogramme 20 dp dans une tuile 36 dp, l’alignement et l’action primaire. Les cartes rapides n’ont plus de hauteur fixe et leurs libellés ne sont plus tronqués à deux lignes. La surface, le texte et le contour suivent Light/Dark, les icônes gardent leurs couleurs fonctionnelles sur fonds pastels.

Le conteneur Accueil reste sous le Header et dans le ScrollView, avec les marges horizontales de page existantes. L’inspection de structure ne détecte pas de chevauchement statique. Le rendu réel avec grandes tailles de texte et captures Android/iOS reste à exécuter sur appareil.

## Icônes et lignes du Menu — 15 décembre 2026

Les lignes d’action Menu réutilisent `AppListItem` et les géométries partagées : conteneur 40 × 40 dp (`controlHeights.compact`), icône 20 dp (moitié du conteneur), rayon 12 dp (`radii.md`), écart 12 dp (`spacing.item`) et hauteur de ligne 56 dp. Navigation et préférences emploient l’icône primaire sur `primarySoft` en Light/Dark. Les actions destructives utilisent les tokens dédiés `dangerIcon` et `dangerIconSoft` afin de garder leurs couleurs sémantiques sans changer les autres états d’erreur.

Les ratios mesurés par `test:contrast` pour les pictogrammes sont de 4,88:1 (vert Light), 6,26:1 (vert Dark), 3,95:1 (déconnexion Light) et 4,84:1 (déconnexion Dark), au-dessus du minimum 3:1 pour les éléments graphiques. Le contrôle tactile et le rendu des chevrons restent à confirmer sur appareil Android/iOS.
