# CampusFlow — rapport de configuration native

**Phase 15.1 — 14 décembre 2026**  
**Résultat :** les configurations locales ont été auditées et la variante Gradle `release` ne référence plus la clé `debug`. La signature réelle et la fusion native release ne peuvent pas être attestées depuis cet environnement; le risque P0 signature reste ouvert.

## Mode de maintenance et source de vérité

- Le dépôt contient un projet Android natif suivi (`android/`), avec manifestes par source set et Gradle. EAS CLI avertit que, lorsqu’un dossier Android existe, il utilise les identifiants natifs et ignore `android.package` dans `app.json` pour le build. Ici les deux valeurs concordent : Gradle `applicationId` et namespace `ma.campusflow.app`; `app.json android.package` `ma.campusflow.app`.
- Le chemin `ios/` existe localement mais ne contient aucun fichier Xcode suivi (`.pbxproj`, `Info.plist`, `Podfile` ou entitlements introuvables). iOS est donc généré par Expo/EAS à partir de `app.json` (CNG), pas entretenu comme un projet Xcode committé.
- Source de vérité Android : projet natif pour les propriétés fusionnées du binaire (applicationId, manifeste, Gradle, SDK); `app.json` reste la configuration Expo/partagée et doit rester cohérent. Source de vérité iOS : `app.json` + plugins Expo/CNG et credentials EAS.
- Le dernier contrôle Expo Doctor est inhérent à cette organisation mixte : propriétés de `app.json` qui ne sont pas resynchronisées lorsque des dossiers natifs sont présents. Il liste `orientation`, `icon`, `splash`, `userInterfaceStyle`, `ios`, `android`, `plugins`. L’avertissement n’a pas été masqué et aucun `prebuild --clean` n’a été exécuté.

## Valeurs comparées

| Paramètre | Expo app config | Projet natif / EAS | État |
|---|---|---|---|
| Identifiant Android | `ma.campusflow.app` | Gradle `applicationId` et `namespace` `ma.campusflow.app`; EAS indique que le natif fait autorité | Concordant |
| Identifiant iOS | `ma.campusflow.app` | Aucun projet Xcode committé; config CNG | Valeur préservée; certificat/équipe non vérifiés |
| Version utilisateur | `0.1.0` | Gradle `versionName` `0.1.0` | Concordant |
| Android build number | Pas défini dans `app.json` | Gradle local `versionCode 1`; EAS remote version lu : `9`, profil prod autoIncrement | Distinct local/EAS; EAS remote est la valeur de build à confirmer dans la console/artifact |
| iOS build number | Pas défini dans `app.json` | EAS remote version lu : `8` | Confirmé en lecture seule; vérifier l’artefact final |
| EAS project | ID `3aa74022-9424-4763-8e89-eab491532898` | Profil EAS résolu | Cohérent |
| Orientation | Portrait | Manifest principal portrait | Concordant |
| Trafic HTTP | Champ non utilisé dans app config | Manifest principal `false`; manifests debug et debugOptimized `true` uniquement | Release source sans exception HTTP |
| Permissions stockage | Bloquées dans app config | Manifest principal contient `tools:node="remove"` pour READ/WRITE_EXTERNAL_STORAGE | Concordant côté sources; fusion release impossible à inspecter ici |
| Langues | FR/EN via expo-localization | `locales_config.xml` présent; app config déclare fr/en | Source native Android présente; validation iOS CNG à la prochaine génération |
| Signature | Aucun secret dans app config | EAS `credentialsSource=remote`; build.gradle local dédié | Source EAS sélectionnée, keystore réel non examiné |

`eas build:version:get` a été utilisé en lecture seule : Android 9, iOS 8. Aucun numéro n’a été modifié. L’application déclare `newArchEnabled: true`, `supportsTablet: true`, `userInterfaceStyle: light` et les plugins SecureStore, Notifications et Localisation.

## Profils EAS résolus

Validation avec un CLI temporaire compatible (sans mise à jour globale ni dépendance de projet) :

| Profil | Distribution | Credentials | Homework | Progression Homework | Auto-incrément |
|---|---|---|---|---|---|
| development | internal | remote | activé | désactivée | non configuré |
| preview | internal | remote | activé | désactivée | non configuré |
| production | store | remote | désactivé | désactivée | true |

`MOBILE_FEATURES.grades` reste `false`. Les variables `EXPO_PUBLIC_APP_ENVIRONMENT` concordent avec chaque profil. Le profil ne déclare pas explicitement `android.buildType`; EAS résout les modes internal/store. Aucun profil EAS n’a été modifié.

## Réseau et manifestes Android

- `android/app/src/main/AndroidManifest.xml` définit explicitement `android:usesCleartextTraffic="false"`.
- `src/debug/AndroidManifest.xml` et `src/debugOptimized/AndroidManifest.xml` autorisent le cleartext via un overlay de debug et `tools:replace`. Aucun `src/release/AndroidManifest.xml` n’existe; ces overlays debug ne sont donc pas dans la variante release déclarée.
- Aucun `network_security_config` personnalisé n’a été trouvé.
- Le client utilise `https://campusflow.ma` par défaut et le garde URL refuse HTTP en production; les exceptions HTTP sont réservées au développement.
- L’option non reconnue `android.usesCleartextTraffic` a été retirée d’`app.json` lors de la consolidation précédente; elle n’a pas été réintroduite.
- La tâche `:app:processReleaseMainManifest` a été tentée. Gradle a arrêté la configuration avec `SDK location not found` (SDK Android invalide/absent dans `android/local.properties` et aucun `ANDROID_HOME` effectif). Donc manifeste fusionné release non produit; la vérification de source seule ne vaut pas une preuve d’artefact.

## État des vérifications natives

- Expo config public et profils EAS production/development/preview résolus.
- `expo install --check` passe; Expo Doctor reste à 17/18 sur l’avertissement de synchronisation native.
- TypeScript et 13 suites passent après les changements; exports JS Android/iOS passent. Ils ne compilent pas la partie native.
- Le wrapper Gradle est présent et Java est installé, mais le SDK Android absent empêche la tâche de fusion du manifeste et toute validation native locale.
- Aucun projet Xcode suivi et aucun macOS/Xcode accessible : signature, entitlements, permissions et archive iOS non vérifiables ici.

## Corrections Phase 15.1

1. Android `release` utilise maintenant `signingConfigs.release`; la config `release` est séparée et vide dans le dépôt pour recevoir la signature de distribution via l’injection EAS ou une configuration locale approuvée.
2. `debug` conserve uniquement `signingConfigs.debug`.
3. Absence de fallback vers debug : la validation locale sans credential release devrait échouer à la validation de signature; cette erreur n’a pas pu être exécutée car le SDK Android manque.
4. `/credentials.json` ajouté à `.gitignore`; aucune clé, mot de passe ou secret n’est ajouté au dépôt.
5. Aucun identifiant d’application, numéro de version, profil EAS, rôle, feature flag, API ou règle métier n’a été modifié.

## Risques et procédure de synchronisation

- L’alerte 17/18 ne doit pas être masquée. Pour la lever proprement, choisir explicitement une stratégie native : conserver Android natif comme source de vérité et revoir les propriétés communes/natives avec les versions CNG; ou réadopter CNG après sauvegarde et comparaison de tous les fichiers natifs. Ne pas lancer prebuild clean dans cette phase.
- Installer/configurer un SDK Android valide avant de vérifier le manifeste fusionné et l’échec de signature local.
- Vérifier les assets icône/splash générés, thème système, ressources locales, permissions plugin et orientation contre le config Expo avant tout prochain build; conserver package/Bundle ID.
- Dans EAS, credentials remote est bien le mécanisme sélectionné; l’existence et l’empreinte de la clé associée n’ont pas été vérifiées. L’écran EAS Credentials requiert une revue manuelle en lecture seule; ne pas choisir d’action update/reset/generate.
- Exigences des builds EAS : EAS prépare les credentials distants et injecte la signature dans Gradle pendant le build. Référence : [documentation officielle sur le processus Android EAS](https://docs.expo.dev/build-reference/android-builds/).
