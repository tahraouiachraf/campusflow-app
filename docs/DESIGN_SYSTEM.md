# Design System CampusFlow — React Native

## Source de référence

Le screen Menu est la référence graphique unique. Sa mise en œuvre actuelle est portée par MenuScreen, BrandHeader, UserProfileCard, CampusIcon, BottomNavigation et les tokens de theme.ts. Le Menu a été observé sur Android en Light et Dark. La carte utilisateur partagée Menu/Profil a été comparée visuellement sur les deux thèmes.

## Tokens relevés

| Domaine | Light | Dark | Source / observation |
|---|---|---|---|
| Fond d’écran | #F3F7FC | #101827 | C.canvas et styles |
| Surface carte | #FFFFFF | #1B2638 ou variantes du thème | Menu et tokens Login |
| Texte principal | #0F2342 | #F1F5F9 | C.dark et palettes |
| Texte secondaire | #64748B | #A4B5CB / #B4C7E0 selon contexte | Menu et palettes |
| Bordure | #E2EAF5 | #344760 ou #2B3B51 selon composant | Tokens et palettes |
| Bleu principal | #0753C8 | Accent #60A5FA dans les composants sombres | C.blue, palette de composant |
| Header | #2563EB → #1E40AF | #1E3A5F → #172554 | getHeaderPalette, AppHeader, MenuOverlayHeader et StatusBar transparente |
| Carte utilisateur | #0869DB → #003DA5 | #1C3457 → #142238 | getMenuAccountPalette |
| Fond icône active | #EAF2FF | #243B5B | C.navActive et navActiveDark |
| Échelle typographique | 11, 12, 13, 14, 15, 17, 24, 28 px | Identique, couleurs adaptées | typography.size |
| Espacements | page 16, carte 16, section 22, élément 12 px | Identiques | spacing |
| Rayons | carte 20, contrôle 14, haut navigation 26 px | Identiques | radii |

Les valeurs spécifiques d’un contrôle ne doivent pas être remplacées mécaniquement si cela modifie sa densité ou sa fonction. Toute exception sera documentée dans les tokens du composant plutôt que recopiée dans plusieurs écrans.

## Langage visuel du Menu

- Header de marque bleu, logo sur tuile blanche, nom blanc, sous-titre bleu clair, commandes translucides bordées; méta établissement/année sous une séparation légère.
- Fond gris bleuté uniforme, cartes blanches en Light et surfaces bleu ardoise en Dark.
- Carte de compte en dégradé, avatar circulaire à anneau fin et silhouette/photo, décor de cercles subtil, nom blanc et ligne établissement avec icône école.
- Entrées de liste dans une surface arrondie commune, séparateurs fins, tuile d’icône pastel avec couleur métier.
- Navigation basse blanche/bleu nuit, angles supérieurs arrondis, icône et libellé actifs dans une capsule pastel, badge Messages conservé.
- Ombres faibles, espacements réguliers, interaction de pression courte, sans animations décoratives permanentes.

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
