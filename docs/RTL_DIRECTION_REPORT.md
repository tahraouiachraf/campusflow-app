# Correction du changement de direction RTL/LTR

## Cause confirmée

La sélection d’une langue LTR appelait `I18nManager.forceRTL(false)` mais continuait d’appeler `allowRTL(true)`. Dans ce mode, la direction native pouvait encore suivre la langue système arabe. Ainsi, les traductions françaises/anglaises pouvaient être correctes alors que la disposition native restait RTL.

Une seconde anomalie empêchait certains styles de texte de se recalculer : le `useMemo` du wrapper partagé `Text` lisait `language` pour la police et l’interligne, mais cette valeur n’était pas dans ses dépendances.

## Corrections

- `src/i18n/languageDirection.ts` centralise la correspondance : `ar` → `allowRTL(true)` et `forceRTL(true)`; `fr`/`en` → `allowRTL(false)` et `forceRTL(false)`. Cela neutralise également une locale de téléphone arabe pour les langues app LTR.
- `src/i18n/LanguageProvider.tsx` persiste la langue avant la mise à jour du contexte et l’application de direction. Au démarrage, la langue enregistrée reste prioritaire; si sa lecture échoue, la direction correspond à la langue appareil de secours.
- Un rechargement se produit uniquement quand `I18nManager.isRTL` est différent de la direction voulue. Il passe par `reloadAppAsync` fourni par Expo, protégé par un verrou pour éviter les appels simultanés.
- Les changements français ↔ anglais ne rechargent pas l’app. Les traductions et styles texte changent directement.
- Le wrapper `Text` inclut maintenant la langue dans ses dépendances de mémoïsation.
- Aucune donnée de session, préférence de thème, route, fonction métier, permission ou état d’affichage Onboarding n’est effacée ou réinitialisée.

## Vérifications automatisées

`npm run test:language-direction` couvre les six transitions exigées, la direction LTR malgré la locale appareil arabe, l’ordre persistance → état → direction, la garde contre les rechargements répétés et le recalcul des styles texte. `npm run typecheck`, `test:i18n`, `test:navigation`, `test:auth`, `test:theme`, `test:typography` et `npx expo config --type public` ont également réussi.

| Scénario | Vérification code | Appareil Android/iOS |
| --- | --- | --- |
| Français → arabe | Rechargement requis, RTL forcé et autorisé | À faire |
| Arabe → français | Rechargement requis, RTL explicitement désactivé | À faire |
| Anglais → arabe | Rechargement requis, RTL forcé et autorisé | À faire |
| Arabe → anglais | Rechargement requis, RTL explicitement désactivé | À faire |
| Français → anglais | Pas de rechargement; changement de contexte immédiat | À faire |
| Anglais → français | Pas de rechargement; changement de contexte immédiat | À faire |
| Fermeture et réouverture | Au démarrage, la langue persistée est relue et sa direction réappliquée; pas de rechargement si la direction native est déjà correcte | À faire |
| Changements successifs | Transitions distinctes vérifiées; garde d’un seul rechargement en cours | À faire |
| Session utilisateur active | Le code de changement ne touche pas au stockage de session; restauration après redémarrage à confirmer | À faire |
| Thèmes clair et sombre | Aucun état de thème n’est modifié; la disposition native s’applique au-dessus des deux thèmes | À faire |

## Limites

La couverture automatisée prouve la décision et l’ordre des opérations, pas le rendu natif. Aucun appareil ni émulateur iOS/Android n’est connecté dans cet environnement. Les dix scénarios ci-dessus doivent encore être exercés sur des builds natifs de production/test, notamment les animations de navigation, calendriers, tableaux, champs, modales, menus et icônes directionnelles. La configuration Expo conserve `supportsRTL: true` ainsi que les locales `fr`, `en`, `ar`.
