# Audit du Design System mobile CampusFlow

## Périmètre et méthode

Audit statique de l’application React Native / Expo dans `C:\NDev\Projets\reactnative\manahij-app`. Les écrans, composants partagés, tokens, thèmes, traductions et scripts présents dans `package.json` ont été examinés. Les vérifications automatiques déclarées ont été exécutées après les corrections ci-dessous.

L’environnement courant ne fournit pas d’appareil connecté ni d’émulateur. Aucune capture avant/après ni validation visuelle complète iOS/Android n’est donc revendiquée.

## Identité et décisions de design

Le brief mentionne une identité bleue. Le code et `docs/DESIGN_SYSTEM.md` indiquent que l’identité active la plus récente est verte (`#047857` / `#065F46`, accent `#10B981`; accent sombre `#34D399`). Les bleus existants restent des accents sémantiques de fonctions. L’audit conserve cette identité active et ne remplace pas les couleurs de marque par une palette bleue historique.

Les tokens de `src/theme/tokens.ts` sont la source centrale pour palettes sémantiques clair/sombre, typographie, espacements, rayons, dimensions des contrôles, icônes, ombres et animations. `src/theme.ts` et ses alias restent en place pour maintenir la compatibilité des écrans qui n’ont pas encore migré. Aucun second fournisseur de thème n’a été introduit.

## Corrections effectuées

| Domaine | Constat / cause | Correction | Fichiers | Statut |
| --- | --- | --- | --- | --- |
| Polices multilingues | Inter est la police latine partagée, mais ses fichiers installés ne couvrent pas les caractères arabes. | Ajout de Noto Sans Arabic, harmonisée sur les poids 400/500/600/700. Le choix de famille dépend de la langue active, sans changer les graisses latines. | `src/theme/tokens.ts`, `src/MobileApp.tsx`, `src/i18n/LanguageProvider.tsx`, `src/shared/components/AppPrimitives.tsx`, `src/features/auth/screens/AuthenticationScreen.tsx`, `package.json`, lockfile, `assets/fonts/NotoSansArabic-OFL.txt` | **Corrigé et testé** |
| Interligne arabe | Les glyphes arabes ont besoin de plus de hauteur que la ligne latine équivalente. | AppText ajoute une hauteur de ligne adaptée en arabe; les champs partagés et le champ de connexion sélectionnent également la famille arabe. | `src/i18n/LanguageProvider.tsx`, `src/shared/components/AppPrimitives.tsx`, `src/features/auth/screens/AuthenticationScreen.tsx` | **Corrigé – validation sur appareil nécessaire** |
| Typographie sémantique | Les tailles et styles de formulaires, erreurs et montants manquaient de variantes nommées communes. | Ajout des variantes tokens `formLabel`, `error`, `status` et `amountSecondary`; labels et erreurs d’AppInput utilisent leurs tokens. | `src/theme/tokens.ts`, `src/shared/components/AppPrimitives.tsx` | **Corrigé et testé** |
| Vérification des polices | Aucun contrôle du mappage de poids et du chargement des polices arabes au démarrage. | Le vérificateur typographique contrôle les poids, assets, chargement initial et sélection dans les composants partagés. | `src/app/verify-typography.cjs` | **Corrigé et testé** |

Les fichiers de police Arabic sont distribués sous OFL; la copie de licence est conservée dans `assets/fonts/NotoSansArabic-OFL.txt`.

## Inventaire écran par écran

Tous les parcours utilisent les primitives et tokens du projet à des degrés différents. Les noms ci-dessous décrivent l’inventaire de code; l’état « validation sur appareil nécessaire » signifie qu’aucune validation visuelle des six configurations langue/thème n’a été faite.

| Écran / groupe | Base partagée observée | État du contrôle visuel FR/EN/AR × clair/sombre |
| --- | --- | --- |
| Onboarding, connexion, paramètres d’authentification | AppText/i18n, AppInput, thème, Safe Area; champ de connexion lié à la langue | **Corrigé – validation sur appareil nécessaire** |
| Accueil et accès rapides | AppHeader, BottomNavigation, cartes et tokens partagés | **En attente de validation fonctionnelle** |
| Mes enfants et profil élève | AppText, AppAvatar, cartes et états partagés; contenus élèves longs non testés visuellement | **En attente de validation fonctionnelle** |
| Menu et profil utilisateur | primitives de liste, carte compte, AppText et composants de navigation | **En attente de validation fonctionnelle** |
| Vie scolaire, emploi du temps, absences, notes et détails de cours | composants métier école, tokens de thème, traductions | **En attente de validation fonctionnelle** |
| Devoirs et évaluations | cartes et états métier, AppText et traductions | **En attente de validation fonctionnelle** |
| Paiements et finances | assemblages finance dédiés, tokens sémantiques et thème | **En attente de validation fonctionnelle** |
| Messages | lignes, filtres et cartes réutilisables, thème et i18n | **En attente de validation fonctionnelle** |
| Actualités / annonces | écrans de liste et détails avec thème partagé | **En attente de validation fonctionnelle** |
| Rapports, transport, cantine et notifications | Existence à confirmer dans l’implémentation/routage actuel; pas de parcours visuel autonome garanti par cet audit | **En attente de validation fonctionnelle** |
| Modales, feuilles et confirmations | quelques modales locales dans les écrans Finance, Menu et Emploi du temps; pas de primitive AppModal générale confirmée | **En attente de validation fonctionnelle** |

Les composants transversaux actuellement disponibles incluent notamment `AppText`, `AppButton`, `AppInput`, `AppSearchInput`, `AppCard`, `AppAvatar`, `AppBadge`, `AppDivider`, `AppSection`, `AppErrorState`, `AppLoadingState`, `EmptyState`, `AppHeader` et `BottomNavigation`. Les composants métier et assemblages existants sont conservés; aucune primitive parallèle n’a été créée.

## Thème, couleurs et exceptions

- Les valeurs sémantiques clair/sombre sont centralisées dans `src/theme/tokens.ts`; les palettes et alias historiques de `src/theme.ts` demeurent nécessaires aux écrans non migrés.
- Des couleurs littérales restent dans quelques usages attachés à une surface de marque ou dans des décorations, par exemple blanc de texte sur bouton de marque, alpha décoratif du header et ombre de navigation. Elles ne doivent pas être remplacées sans inspection du rendu.
- `TimetableScreen` conserve une feuille de détails et des styles locaux; une migration de cette composition vers une modal partagée nécessite une revue visuelle et fonctionnelle.
- La vérification de contraste automatisée passe pour les combinaisons sémantiques contrôlées. Elle ne mesure pas toutes les superpositions, images, gradients et contenus réels de chaque écran.

## Navigation, RTL et accessibilité

| Point | Résultat | Statut |
| --- | --- | --- |
| Navigation et régressions de routes | Vérificateur de navigation existant exécuté; aucune modification de routes dans cette passe. | **Corrigé et testé** |
| Arabe et direction RTL | Direction native centralisée par langue; la direction LTR désactive l’héritage de la locale arabe du téléphone. Tests automatisés des six transitions; ordre des icônes directionnelles, menus, tableaux et zones de texte reste à observer sur Android/iOS. | **Corrigé – validation sur appareil nécessaire** |
| Safe Areas et barres système | Le code contient des intégrations Safe Area sur plusieurs écrans, mais chaque appareil, encoche, clavier et orientation n’a pas été inspecté. | **En attente de validation fonctionnelle** |
| Labels et rôles accessibles | Des rôles, labels et états existent dans les primitives et plusieurs écrans. Cela ne prouve pas la qualité de tout le parcours avec TalkBack/VoiceOver. | **En attente de validation fonctionnelle** |
| Grandes polices, contenus longs et tailles d’écran | AppText conserve le redimensionnement natif par défaut. Aucun essai visuel à grande taille, petit écran ou tablette n’a été réalisé. | **En attente de validation fonctionnelle** |
| Permissions et isolation de données | Hors du périmètre de l’harmonisation UI; l’application mobile seule ne peut pas prouver les contrôles serveur. | **À vérifier côté backend** |

## Vérifications exécutées

- `npm run typecheck` — réussi.
- Tous les scripts présents dans `package.json` ont réussi : `test:api-client`, `test:server-url`, `test:navigation`, `test:auth`, `test:home`, `test:school`, `test:finance`, `test:messages`, `test:profile`, `test:feedback`, `test:contrast`, `test:i18n`, `test:homework`, `test:theme`, `test:typography`, `test:announcements`.
- `npx expo config --type public` — réussi; configuration iOS/Android avec locales `fr`, `en`, `ar` et RTL activé.
- `npx expo install --check` — dépendances à jour.
- `npm install` a signalé 11 vulnérabilités npm (7 modérées, 4 élevées). Elles n’ont pas été corrigées par cette tâche, car une mise à niveau générale aurait dépassé le périmètre graphique et linguistique.
- Aucun script ESLint dédié n’est défini dans `package.json`.
- Aucun appareil, émulateur ou capture visuelle n’était disponible; les six combinaisons langue/thème et les variantes parent/élève ne sont pas déclarées visuellement conformes.

## Vérifications restantes

1. Capturer et revoir les écrans réels en français, anglais et arabe, en clair et sombre, sur Android et iOS.
2. Examiner RTL des calendriers, flèches, listes, champs, navigation et modales; vérifier grande taille de police, petits appareils/tablettes et textes longs.
3. Tester TalkBack et VoiceOver, focus clavier, zones tactiles et contraste sur contenu représentatif.
4. Réconcilier les effets de génération Android déjà signalés dans `docs/MOBILE_AUDIT_REPORT.md` avant de générer un build de publication; cette tâche n’a ni nettoyé ces fichiers ni créé/poussé/publié un build.
5. Confirmer que les fonctionnalités désactivées en production le restent; aucune fonctionnalité, API, permission, règle métier ou donnée n’a été modifiée par l’harmonisation.

## Conclusion

Le socle de typographie multilingue et les tokens sont cohérents, et les contrôles de code disponibles passent. La couverture visuelle de toutes les pages n’est pas certifiée : les parcours réels, RTL, appareils, grandes polices et technologies d’assistance exigent encore une validation manuelle. L’identité verte active du dépôt a été conservée malgré la mention de bleu dans le brief.

## Mise à jour — Onboarding comme référence principale

`src/features/onboarding/screens/OnboardingScreen.tsx`, les composants `src/features/onboarding/components/` et `src/features/onboarding/styles/onboarding.styles.ts` sont désormais documentés comme référence principale. L’analyse des valeurs présentes dans le code a relevé : titre 28/34 en 800, description 16/23, logo dans un badge 42 × 42 à rayon 14, rayons d’action 14/17, bouton principal de 56 dp, rayon de carte de 20, cadre horizontal de 20 dp, pagination en capsules 7/26 × 7 dp et transition de 260 ms respectant Reduce Motion.

Les fichiers Onboarding n’ont pas été édités. Leur apparence s’appuie toujours sur leur feuille de styles et `getOnboardingPalette`; aucune nouvelle valeur de thème ne leur est imposée. Le design partagé reprend progressivement leurs proportions pour les autres écrans : l’échelle display commune est 28/34, les boutons partagés sont de 56 dp avec rayon 17 et texte 15/20 en gras, le bouton de connexion adopte ces mêmes dimensions, le badge logo de l’en-tête partagé passe à 42 × 42/rayon 14, et l’indicateur actif de navigation réutilise le rayon de 17. Les écrans métier gardent leur structure, palette sémantique et densité propres.

`npm run test:typography` vérifie maintenant les valeurs de référence Onboarding en plus du chargement des polices et des tokens partagés. Cette vérification protège les valeurs sources contre une modification accidentelle, mais ne remplace pas une comparaison de captures sur appareil. L’Accueil, Enfants, Vie scolaire, Emploi du temps, Présences, Finance, Messages, Actualités et Profil restent à comparer visuellement dans les six combinaisons langue/thème et avec les profils disponibles.
