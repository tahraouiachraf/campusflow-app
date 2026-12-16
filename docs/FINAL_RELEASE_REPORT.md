# CampusFlow Mobile — rapport de finalisation et préparation au premier lancement

**Date de contrôle : 15 décembre 2026**
**Résultat général : NO GO de production pour Android et iOS.** Les contrôles automatisés et exports JavaScript ne remplacent pas la recette authentifiée ni les artefacts natifs signés.

## Synthèse exécutive

Le code existant a passé TypeScript et ses 15 suites automatisées. Les contrôles de thème, i18n, contrastes et devoirs sont verts. Les exports JavaScript Android et iOS ont été effectués vers un dossier temporaire en désactivant la génération Hermes, car l’exécuteur a refusé l’écriture du fichier bytecode temporaire. `expo install --check` confirme les versions selon la carte locale, avec avertissement réseau.

Un émulateur Android était actif. Expo Go a affiché l’écran d’accueil, mais une session déjà restaurée contenait des données réelles. La navigation a été interrompue. Cela ne constitue pas une recette des parcours parent/élève et aucune donnée de ce compte n’est reproduite dans ce rapport.

Aucun contrat API, règle métier, rôle, permission, feature flag, configuration native, signature, backend, dépendance ou ressource native n’a été modifié pendant cette intervention. Un build Android local Debug a été créé et installé pour la recette. Aucun build EAS, build iOS, commit, push, déploiement, soumission ou publication n’a été lancé.

## Checklist

**1 point entièrement validé sur 13, soit 8 %.** Le seul point complètement vérifié est l’exécution des tests automatisés. Les autres points restent partiels ou bloqués. Le détail et les preuves sont dans [la checklist de lancement](LAUNCH_CHECKLIST.md).

## Versions et identité

- `package.json` annonce `0.1.0` comme version du package npm. Ce n’est pas la version commerciale de l’application.
- `app.json` et `android/app/build.gradle` déclarent la version commerciale `1.0.0`.
- Gradle fixe Android `versionCode 9` et `versionName 1.0.0`.
- Les valeurs EAS distantes précédemment consultées en lecture seule sont `versionCode 9` et `buildNumber 8`. Le profil de production utilise l’auto-incrément distant.
- Le propriétaire a confirmé qu’aucune version n’a été soumise à Play et qu’aucune version ni aucun build ne figure dans App Store Connect. Les consoles n’ont pas été vérifiées en direct pour cette intervention.
- L’affichage dynamique de la version n’a pas pu être confirmé sur une installation native de production.
- La configuration Gradle associe `release` à `signingConfigs.release`; le commentaire précise qu’EAS injecte le keystore de distribution. Aucun AAB récent n’était disponible pour vérifier cryptographiquement la signature. L’ancien rapport qui associait la release locale au keystore debug ne décrit plus la configuration actuelle.

## Marque, typographie et interface

- L’icône CampusFlow, l’image adaptative Android et le splash sont référencés par `app.json`. Les fichiers de marque sont inclus dans l’export JavaScript.
- Quatre variantes locales Inter sont présentes dans assets/fonts et chargées par le bootstrap. test:typography passe. Le rendu visuel exhaustif et les grandes tailles de texte restent à vérifier sur appareil.
- Les thèmes et ratios testés par le vérificateur passent. Les combinaisons Light/Dark, FR/EN, modules, tailles de texte, animations réduites, Safe Areas et clavier n’ont pas été parcourus intégralement sur appareil.
- Le module Exercices et devoirs passe ses contrôles locaux. Les drapeaux de lecture et d’écriture en production restent désactivés.
- Une seule observation réelle de l’écran Accueil a été faite dans Expo Go sur Android. Elle n’est pas une capture anonymisée de recette et ne valide aucun autre parcours.

## Résultats techniques

| Vérification | Résultat | Limites |
|---|---|---|
| `npm run typecheck` | Réussi | Aucune |
| 15 suites `test:*` | Réussies | Tests locaux, aucune requête authentifiée à l’API hébergée |
| `npx expo install --check` | Dépendances à jour selon la carte locale | Métadonnées en ligne inaccessibles, vérification limitée |
| `npx expo-doctor` | Bloqué | `ENOTFOUND registry.npmjs.org` durant la récupération de l’outil |
| `npm audit --omit=dev` | Indisponible | Endpoint d’audit npm inaccessible. Ne clôt pas les avis antérieurs |
| Expo export Android | Réussi avec `--no-bytecode` | Bundle JS seul, sans compilation native |
| Expo export iOS | Réussi avec `--no-bytecode` | Bundle JS seul, sans compilation native |
| Export Hermes par défaut | Échoué | Permission refusée pour écrire `index.hbc` dans le répertoire temporaire de l’exécuteur |
| Git diff checks | `git diff --check` réussi. `git diff --cached --check` signale des lignes vides finales préexistantes dans 7 fichiers déjà indexés | Les changements indexés ont été préservés sans modification |

## Écrans et parcours

La checklist détaillée des modules, langues et thèmes est partielle. Les tests automatisés couvrent les helpers et contrats de l’application pour API, auth, navigation, accueil, vie scolaire, finance, messages, profil, feedback, thème, contraste, i18n et devoirs. Ils ne prouvent pas l’affichage complet de chaque écran ni le comportement de l’API hébergée.

Aucun test de connexion, paiement, transport, messages, déconnexion, restauration, erreurs réseau ou changement de compte n’a été exécuté dans la session personnelle restaurée. Il faut les refaire en préproduction avec comptes fictifs autorisés.

## Risques et défauts ouverts

| Priorité | Risque | État |
|---|---|---|
| P0 | Isolation des données et autorisations du backend hébergé non prouvées sur API de recette authentifiée | Bloquant |
| P0 | Empreinte de la signature d’un AAB de production non vérifiée avec le certificat attendu de Play | Bloquant |
| P1 | Avis npm encore ouverts, audit impossible hors ligne | À arbitrer après audit réseau |
| P1 | Recette complète parent/élève et validation iOS manquantes | Bloquant avant lancement |
| P1 | Données de confidentialité, fiches store et accès de publication à confirmer en direct | À vérifier |
| P2 | Matrice visuelle exhaustive Light/Dark, FR/EN, accessibilité et tailles d’écran incomplète | À exécuter |

Les contrôles spécifiques Expo Doctor, audit npm, git et appareil sont décrits dans [la checklist](LAUNCH_CHECKLIST.md). Les conclusions antérieures sont conservées dans les rapports de préparation et le registre des anomalies.

## Actions manuelles nécessaires avant un nouveau GO

1. Fournir un environnement API de recette et des comptes fictifs Parent/Élève autorisés.
2. Déconnecter ou isoler la session Android personnelle avant de reprendre la recette, sans effacer de données existantes.
3. Faire signer un AAB par la configuration EAS autorisée et vérifier l’empreinte du certificat sans exposer la clé privée.
4. Confirmer dans Play Console le code maximal téléversé, l’app CampusFlow, les pistes et les permissions de production.
5. Vérifier l’accès App Store Connect, le bundle, le build number, le certificat et le profil de provisioning.
6. Exécuter la recette Android et iOS, les thèmes/langues, les grandes tailles de texte, TalkBack/VoiceOver, Safe Areas et erreurs réseau.
7. Réexécuter Expo Doctor, l’audit npm et les contrôles Git lorsque le réseau et l’accès Git sont disponibles.
8. Vérifier Data Safety/App Privacy, politique de confidentialité, suppression du compte, comptes reviewer et métadonnées.

## Décision

**Android — NO GO. iOS — NO GO.** Les sources peuvent être soumises à une recette contrôlée, mais l’état présent n’est pas une preuve de disponibilité en production. Cette intervention a créé un APK Android local Debug, sans build EAS, soumission ni publication.

## Ratios de contraste mesurés

Les mesures viennent de `npm run test:contrast`, calculées à partir des tokens actifs du projet. Tous les seuils assertés ont été atteints.

| Combinaison | Light | Dark | Seuil |
|---|---:|---:|---:|
| Texte principal / arrière-plan | 17,06:1 | 16,22:1 | 4,5:1 |
| Texte secondaire / arrière-plan | 7,24:1 | 11,97:1 | 4,5:1 |
| Texte secondaire / surface | 7,58:1 | 10,24:1 | 4,5:1 |
| Placeholder / surface du champ de recherche | 4,76:1 | 5,93:1 | 4,5:1 |
| Placeholder / fond de saisie | 4,55:1 | 6,37:1 | 4,5:1 |
| Bordure de contrôle / surface | 4,02:1 | 3,20:1 | 3:1 |
| Texte sur bouton principal | 5,48:1 | 7,69:1 | 4,5:1 |
| Texte de badge danger adouci | 5,15:1 | 4,81:1 | 4,5:1 |

Le test inclut aussi les surfaces élevées et atténuées, les couleurs sémantiques, les badges, les icônes des modules et le texte secondaire du header. Ces résultats valident les paires codées dans le test. Ils ne couvrent pas les couleurs composites, transparences natives, photos ou le rendu mesuré de chaque écran.

### Précision sur les vulnérabilités npm déjà ouvertes

Les rapports antérieurs disponibles ne donnent pas tous le même instantané : l’un consigne 25 avis (3 élevés et 22 modérés), un autre 23 avis (2 élevés et 21 modérés). Le nouvel audit a échoué avant de récupérer les données du service npm. Aucun de ces avis antérieurs n’est donc considéré comme résolu ici. Le nombre exact actuel doit être relu quand le service npm sera accessible.


## Addendum — reprise factuelle du 15 décembre 2026

### Environnement et cause constatée

Le projet est `C:\NDev\Projets\reactnative\manahij-app`, branche `develop`, HEAD `056c815 APP-028`. package.json utilise `index.ts`, qui enregistre `src/MobileApp.tsx` puis `src/app/MobileApp.tsx`. Le Menu actif est `src/features/menu/screens/MenuScreen.tsx`.

Au début, ADB montrait `host.exp.exponent` Expo Go 54.0.8, mais aucun `ma.campusflow.app`. Le manifeste identifiait CampusFlow et le projet local. L’expérience était un bundle de développement exécuté dans Expo Go, pas le paquet natif autonome. L’installation personnelle de l’utilisateur n’est pas identifiable depuis cet AVD.

Les journaux Android montraient `TypeError: Cannot read property 'layout' of null` dans `SkeletonBlock` au chargement de ScreenLoadingSkeleton. onLayout utilisait l’événement synthétique dans un updater différé. src/components/Shared.tsx copie maintenant la largeur avant la mise à jour d’état. Metro a répondu HTTP 200 pour le bundle Android transformé, taille observée 6 974 283 octets, contenant le callback corrigé. La capture après correction n’a pas été obtenue, l’inspection CUA ayant été arrêtée par Échap. La correction est prouvée par le code et le bundle, pas par le rendu après correction.

### Installation native de test

L’AVD app a été lancé depuis le SDK existant. npx expo run:android --no-bundler a terminé assembleDebug avec succès. L’APK local a été installé et ma.campusflow.app/.MainActivity lancée via Expo Development Client. ADB confirme versionName=1.0.0 et versionCode=9. Cela prouve l’installation Debug et les métadonnées, pas la signature de production ni les écrans après démarrage.

### Corrections et vérifications

- src/components/Shared.tsx — correction de SkeletonBlock.onLayout, qui lisait l’événement après son recyclage.
- src/features/menu/screens/MenuScreen.tsx — sélecteurs langue et apparence remplacés par des Bottom Sheets avec radio, confirmation, accessibilité et tokens.
- src/app/MobileApp.tsx — choix Système réinitialisant la surcharge, en conservant la persistance Clair/Sombre et la langue.
- src/i18n/translations/fr.ts et src/i18n/translations/en.ts — libellés de feuille et options traduits.
- src/features/profile/verify-profile.cjs — assertion resserrée à la fonction de déconnexion et trois assertions ajoutées sur les sélecteurs.

npm run typecheck passe. Les 15 suites automatisées passent, dont le test Profil à 40 assertions. test:contrast passe selon ses seuils. test:i18n inspecte 192 clés littérales, 123 entrées françaises et 594 anglaises, sans manque détecté par ses règles. test:homework passe avec 81 assertions.

### Limites restantes

Les Bottom Sheets ont été ajoutées d’après les demandes précédentes. Le choix Système existait déjà dans le comportement global lorsque la préférence explicite est absente. Aucun endpoint, contrat API, rôle, permission, feature flag, configuration native suivie, signature ou donnée métier n’a changé. Les parcours authentifiés restent à exécuter avec des comptes fictifs sur une API de recette. Le rendu post-installation, Login, Menu, Profil, langues et thèmes sont NON VÉRIFIÉS SUR APPAREIL. Le seul point entièrement validé sur 13 reste les tests automatisés.

## Addendum — uniformisation du Menu

L’inspection du Menu réellement monté a confirmé que Préférences utilisait une carte extérieure teintée, une carte intérieure blanche et des styles de lignes distincts. Les groupes Fonctionnalités, Vie scolaire, Préférences et Compte utilisent maintenant la primitive partagée MenuSection, et leurs lignes utilisent MenuItem. Ce dernier réutilise AppListItem tout en centralisant hauteur, séparateurs, espacements, feedback tactile et couleurs d’icônes. La variante destructive applique les tokens dangerIcon et dangerIconSoft.

Les valeurs Français/English et Clair/Sombre/Système apparaissent sous les intitulés dans les mêmes lignes. Les Bottom Sheets, leurs confirmations et la persistance restent en place. Les styles locaux de carte et de lignes des Préférences ont été supprimés. npm run typecheck, npm run test:profile (40 assertions), npm run test:contrast et npm run test:i18n passent. L’émulateur Android est connecté, mais aucun compte de test n’a été utilisé et aucune capture après cette correction n’a été obtenue. La validation graphique Light/Dark, FR/EN et Android/iOS reste en attente. Le point 05 reste partiel et le compteur demeure 1/13.
