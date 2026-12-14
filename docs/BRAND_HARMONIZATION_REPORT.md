# CampusFlow — Rapport d’harmonisation de marque (Phase 15.4.0)

**Date : 14 décembre 2026**
**Périmètre :** application mobile Expo/React Native uniquement.
**État :** Phase 15.4 partiellement exécutée; voir l’actualisation de recette ci-dessous.

## Décision de marque

Le favicon du backend local `C:\xampp\htdocs\manahij-school\public\favicon.svg` utilise un fond vert `#147D72`, un C blanc et un accent or `#E5C16D`. Ce fichier est la référence graphique officielle exploitable trouvée. La palette d’interface suit le vert indicatif demandé (`#047857`, `#065F46`, `#10B981`, `#D1FAE5`) et la palette Dark dédiée (`#101827`, `#1B2638`, accent `#34D399`). Les couleurs bleu, rouge et orange restent réservées aux fonctions informatives, notes, transport, erreurs et avertissements.

Le site `https://campusflow.ma/` n’a pas pu être joint depuis cet environnement. Son CSS local contient encore des variables bleues; ce dépôt backend n’a pas été modifié. Le logo reproduit donc le favicon local vert, tandis que l’application ne prétend pas avoir vérifié la charte web déployée.

## Modifications réalisées

- Tokens Light/Dark et gradients de marque mis à jour dans `src/theme/tokens.ts`; les gradients de boutons ont trois arrêts verts vérifiés pour le texte blanc.
- Palettes partagées Header, menu, Home, Login, onboarding, école, Messages, finance et arrière-plan animé harmonisées dans `src/theme.ts` et `src/components/AnimatedHeaderBackground.tsx`.
- Sélection active de BottomNavigation, surfaces sombres et actualisation des élèves utilisent l’accent vert; les accents fonctionnels des services demeurent distincts.
- Favicon officiel reproduit dans `assets/campusflow-brand-mark.svg`; icône, foreground adaptatif, wordmark et illustrations onboarding recolorés. Ressources splash Android densité par densité, couleur native de lancement et icônes adaptatives Android ajoutées. `app.json` référence les assets et configure le splash Dark via `expo-splash-screen`.
- `expo-splash-screen` ajouté à la version gérée par Expo SDK 54; aucune autre dépendance ni version de l’application/identifiant natif modifiée.
- Aucun endpoint, rôle, permission, feature flag ou règle métier touché. Aucun `prebuild`, build cloud, publication, commit ou push lancé.

## Contrastes mesurés

Les ratios proviennent de `src/theme/tokens.ts`; seuils WCAG utilisés : 4,5:1 pour texte normal, 3:1 pour grands textes/éléments non textuels. Le texte blanc du bouton est contrôlé contre chaque arrêt du gradient vert (seuil 4,5:1).

| Paire | Light | Dark | Seuil |
|---|---:|---:|---:|
| textPrimary / background | 15.33:1 | 16.98:1 | 4.5:1 |
| textPrimary / surface | 16.03:1 | 14.53:1 | 4.5:1 |
| textPrimary / surfaceElevated | 16.03:1 | 12.43:1 | 4.5:1 |
| textSecondary / background | 7.24:1 | 11.97:1 | 4.5:1 |
| textSecondary / surface | 7.58:1 | 10.24:1 | 4.5:1 |
| textSecondary / surfaceElevated | 7.58:1 | 8.76:1 | 4.5:1 |
| placeholder / inputBackground | 4.55:1 | 6.37:1 | 4.5:1 |
| primary / surface | 5.48:1 | 7.91:1 | 3:1 |
| danger / surface | 4.83:1 | 5.50:1 | 3:1 |
| success / surface | 4.29:1 | 9.98:1 | 3:1 |
| White text / #047857 → #065F46 → #064E3B | 5.48–9.72:1 | 5.48–9.72:1 | 4.5:1 |

Le nouveau `test:contrast` échoue si l’un de ces seuils n’est pas respecté. Le token success clair 4.29:1 reste au-dessus du seuil non-textuel de 3:1; il ne doit pas servir à du texte petit sur surface blanche.

## Contrôles exécutés / restant

Typecheck et `test:contrast` passent après les dernières corrections. La suite complète, exports Android/iOS, vérifications Expo et contrôles Git sont répertoriés dans le compte rendu final de cette phase. Aucun appareil Android n’est actuellement connecté; captures, lancement natif et rendu du splash/icône sur appareil sont à valider dans une build dédiée. La validation iOS physique reste également requise.

## Points non modifiés

Les rapports maintiennent ouverts les risques préexistants de sécurité backend, certificat AAB et dépendances. Les résultats d’`npm audit` n’ont pas été masqués ni corrigés dans cette phase. Les fonctionnalités notes (désactivées) et écritures devoirs (désactivées) restent sous leurs garde-fous actuels.

## Vérifications finales Phase 15.4.0 — 14 décembre 2026

- `npm run typecheck` : PASS.
- 13 suites `test:*` (`api-client`, `server-url`, `navigation`, `auth`, `home`, `school`, `finance`, `messages`, `profile`, `feedback`, `contrast`, `i18n`, `homework`) : PASS.
- `npx expo install --check` : PASS, dépendances alignées.
- Exports Metro Android et iOS : PASS, 1 027 modules chacun; bundles 3.19 MB et 3.17 MB.
- `npx expo-doctor` : 17/18; contrôle restant : propriétés Expo non synchronisées avec les répertoires natifs existants. Aucun prebuild exécuté.
- `npm audit` : 23 avis (0 critique, 2 élevés, 21 modérés), conservés comme risques ouverts.
- ADB : aucun appareil listé; revue réelle des captures et de l’icône/splash native Android/iOS reste en attente.
- `git diff --check` et `git diff --cached --check` : PASS. Des modifications demeurent partiellement staged; aucun commit/push n’a été effectué.
## Recette visuelle Phase 15.4 — 14 décembre 2026

La Phase 15.4 a maintenant produit des captures anonymes Expo Go Android : onboarding Light et Login Light/Dark dans `docs/screenshots/phase-15.4/`. Elles confirment le rendu des ressources de marque dans ces écrans. L’APK debug compile, mais son bundle natif dev ne s’est pas connecté à Metro; aucune conclusion de rendu release sur l’icône/splash Android, et aucune preuve iOS ne sont revendiquées. `app.json` utilise maintenant le mode système automatique et `expo-system-ui ~6.0.9`; l’introspection inclut les variantes splash clair/sombre sans les deux avertissements de configuration initiaux. Le splash en release doit encore être validé sur un artefact store. L’observation des icônes de StatusBar en Dark reste à confirmer hors Expo Go.
