# CampusFlow — checklist de lancement

Mise à jour le 15 décembre 2026. Aucun build EAS, commit, push, déploiement, soumission ni publication n’a été effectué.

## Progression

**1/13 validé — 8 %**
`█░░░░░░░░░░░░`

| # | Statut | Point | Preuve et reste à faire |
|---|---|---|---|
| 01 | ⚠️ Partiellement validé | Exercices et devoirs harmonisés et fonctionnels | Les 81 assertions de `test:homework` passent et les feature flags de production restent désactivés. La vérification authentifiée sur API de recette n’a pas eu lieu. |
| 02 | ⚠️ Partiellement validé | Logo et icônes Android/iOS | `app.json` référence le logo CampusFlow et l’icône adaptative. Les ressources sont présentes. Le rendu natif complet, les variantes d’icônes et le splash installé n’ont pas été vérifiés. |
| 03 | ⚠️ Partiellement validé | Police homogène | Quatre fontes Inter locales et les faces 400/500/600/700 sont chargées avant l’interface. Test typographique ciblé ajouté. Vérification du rendu sur appareil et des grandes tailles de texte encore requise. |
| 04 | ⚠️ Partiellement validé | Harmonie Light/Dark | `test:theme` et `test:contrast` passent. Les ratios des tokens sont documentés dans le rapport final. La comparaison visuelle complète reste ouverte. |
| 05 | ⚠️ Partiellement validé | Menu, Profil et sélecteurs | Le Menu utilise maintenant MenuSection pour Fonctionnalités, Vie scolaire, Préférences et Compte, avec une surface, une bordure, un rayon, un titre et des espacements communs. Toutes les lignes utilisent MenuItem, y compris les Préférences. Français/English et Clair/Sombre/Système restent sous leur libellé, et les Bottom Sheets sont conservées. Compte garde uniquement la politique et la déconnexion confirmée. Le Profil n’affiche pas les actions ni réglages globaux. test:profile (40 assertions), TypeScript, test:contrast et test:i18n passent. L’émulateur Android est connecté, mais aucun compte de test n’a été utilisé et aucune capture Menu après cette correction n’a été obtenue. Le rendu Android/iOS reste à valider, point 05 partiel.
| 06 | ⚠️ Partiellement validé | Light/Dark et FR/EN | `test:i18n` et `test:theme` passent. Les quatre combinaisons n’ont pas été parcourues sur appareil. |
| 07 | ⚠️ Partiellement validé | Versions et affichage dynamique | Cause de `V54.0.8` prouvée : l’ancien footer prenait la version native de l’hôte Expo Go avant la configuration CampusFlow. ADB confirme Expo Go `54.0.8` et CampusFlow `1.0.0`, code 9. Après correction, le Menu a été ouvert dans Expo Go sur l’émulateur Android et la capture `docs/captures/version-footer-menu-android.png` confirme la ligne unique `CampusFlow V1.0.0`. Expo Go lit `Constants.expoConfig.version`; les builds natifs lisent `Application.nativeApplicationVersion`, puis la configuration en secours. EAS en lecture seule : Android 9, iOS 8; prochains compteurs 10/9 avec auto-incrément. `test:profile` couvre Expo Go, natif et secours. Affichage dans un binaire natif et consultation directe des consoles des stores restent à faire. Absence de soumission déclarée par le propriétaire. |
| 08 | 🔴 Bloqué | Parcours Parent et Élève sur appareil | L’AVD Android `app` a été relancé. L’APK Debug `ma.campusflow.app` a été installé et lancé via Expo Development Client. ADB confirme `versionName 1.0.0` et `versionCode 9`. L’inspection visuelle a été arrêtée par la touche Échap avant capture du rendu. Aucun compte de recette Parent/Élève n’a été utilisé, les parcours authentifiés restent bloqués.
| 09 | ✅ Validé | Tests automatisés | `npm run typecheck` et les 15 suites `test:*` passent après le correctif du test de persistance. `test:contrast`, `test:i18n`, `test:theme`, `test:typography` et `test:homework` sont inclus.
| 10 | 🔴 Bloqué | Sécurité du backend hébergé | Aucune validation authentifiée sur une API de recette avec comptes fictifs n’a été possible. Les tests locaux ne prouvent pas la sécurité du serveur hébergé. Risque P0 maintenu. |
| 11 | 🔴 Bloqué | Signature Android de production | Gradle attend une configuration `release` injectée par EAS. Aucun AAB de production n’a été généré ici et l’empreinte du certificat n’a pas été comparée à Play Console. Risque P0 maintenu. |
| 12 | 🔴 Bloqué | Builds natifs Android et iOS validés | Une compilation locale Android Debug a réussi et l’APK a été installé sur l’AVD. Ce n’est pas un artefact de production signé. Aucun build EAS ou iOS n’a été effectué.
| 13 | ⚠️ Partiellement validé | Accès aux stores et à la production | Le propriétaire déclare aucune version soumise à Google Play et aucune version/build dans App Store Connect. L’état actuel des fiches, pistes et permissions de publication n’a pas été vérifié pour CampusFlow. |


Point 03 intègre le correctif Inter et reste partiel jusqu’à la recette Android/iOS. Point 05 inclut maintenant MenuSection et MenuItem partagés, les cartes uniformes en Light/Dark, les valeurs de Préférences sous les libellés et les icônes 40 × 40 dp avec icônes de 20 dp. Contrastes et tests ciblés passent. Il reste partiel jusqu’à la vérification visuelle sur appareil et l’essai du lien de confidentialité. Point 09 inclut le test de régression typographique ajouté le 15 décembre. L’avancement total reste inchangé à 1/13.

## Contrôles techniques du 15 décembre

- `npm run typecheck` — réussi.
- 15 suites `test:*` — réussies lors de la reprise précédente. Pour le correctif du footer version : typecheck et `test:profile` (43 assertions) réussis; rendu visuel non vérifié.
- Android Debug local — `assembleDebug` réussi, APK installé sur l’AVD. Contrôle natif visuel interrompu par la touche Échap.
- `npx expo install --check` — dépendances déclarées à jour selon la carte locale Expo. L’accès au service des versions était hors ligne, la vérification est donc limitée.
- `npx expo-doctor` — non exécuté, téléchargement impossible, erreur réseau `ENOTFOUND registry.npmjs.org`.
- `npm audit --omit=dev` — résultat indisponible, endpoint npm d’audit inaccessible hors ligne. Les risques P1 déjà consignés restent ouverts.
- Exports Android et iOS — réussis avec `--no-bytecode`. L’export normal n’a pas pu écrire le bytecode Hermes temporaire dans l’environnement d’exécution.
- `git diff --check` — réussi après les corrections documentaires. `git diff --cached --check` — échoue sur des lignes vides finales préexistantes dans docs/RELEASE_CHECKLIST.md, docs/VERSIONING_REPORT.md, MessageEmptyState.tsx, school.styles.ts, MessagesScreen.tsx, theme.ts et tokens.ts. Les fichiers indexés restent intacts pour préserver les changements existants.

## GO / NO GO

- **Android — NO GO** pour la production. Il manque une recette avec compte fictif, un artefact natif signé vérifié, la comparaison du certificat et la validation de la console.
- **iOS — NO GO** pour la production. Il manque une recette iOS, un artefact natif/TestFlight, la validation du build et App Store Connect.
- Aucun lancement public n’est autorisé par cette checklist.


## Reprise des corrections — 15 décembre 2026

Le dépôt contrôlé est `C:\NDev\Projets\reactnative\manahij-app`, branche `develop`, HEAD `056c815`. Le point d’entrée est `index.ts → src/MobileApp.tsx → src/app/MobileApp.tsx`. Le Menu effectif est `MenuScreen`. Avant installation, l’appareil exécutait Expo Go 54.0.8 avec l’expérience Metro de ce dépôt. Aucun paquet autonome CampusFlow n’y était installé. Le bundle reçu pointait vers `8081/index.ts.bundle`. Les journaux Android enregistraient une exception dans `SkeletonBlock`, un accès différé à `event.nativeEvent.layout.width` après recyclage de l’événement.

La largeur est copiée avant la mise à jour différée de l’état. Metro a répondu HTTP 200 et le bundle transformé contenait le callback corrigé avec `nextWidth`. Le build Android Debug a réussi et l’installation a confirmé `versionName=1.0.0` et `versionCode=9`. La capture de l’interface après lancement a été interrompue par la touche Échap. Login, Menu/Profile et l’état après chargement restent `NON VÉRIFIÉS SUR APPAREIL`.

Le seul point pleinement validé reste les tests automatisés. L’API de recette, la signature de production, le build iOS et les autorisations de store restent ouverts. Aucun EAS, déploiement, publication, commit ou push n’a été effectué.
