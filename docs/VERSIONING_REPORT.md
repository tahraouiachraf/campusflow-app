# CampusFlow — audit et stratégie de versions

**Date :** 15 décembre 2026

## Résultat de l’audit

Aucune valeur `5.0.8` n’est déclarée comme version de l’application dans la configuration Expo, le code d’interface ou Gradle. La chaîne `5.0.8` existe dans `package-lock.json` comme version d’une dépendance transitive (`y18n`), sans rôle dans la version affichée. La version du paquet privé du projet est `0.1.0` et n’est pas utilisée pour afficher la version de l’application.

La valeur constatée `V54.0.8` provenait exactement de la priorité donnée à `Application.nativeApplicationVersion` dans `src/components/AppFooter.tsx`. Sur l’émulateur, ADB confirme que le paquet hôte Expo Go `host.exp.exponent` porte `versionName 54.0.8`; le paquet CampusFlow installé porte `versionName 1.0.0`. Comme Expo Go fournit une version native non vide, l’ancien code affichait celle de l’hôte avant d’atteindre `Constants.expoConfig?.version`. Il s’agit de la version de l’application hôte Expo Go, pas de la version commerciale CampusFlow, du SDK Expo, ni d’un compteur natif CampusFlow. Le SDK du projet est `expo ~54.0.35`, `app.json` déclare CampusFlow `1.0.0`, et `package.json` `0.1.0` ne sert pas au footer.

## Sources et compteurs vérifiés

| Élément | Avant | Retenu après cette intervention | Source / note |
|---|---:|---:|---|
| Version commerciale Expo | `0.1.0` | `1.0.0` | `app.json`, pour le premier lancement officiel |
| Version commerciale Android | `versionName 0.1.0` | `versionName 1.0.0` | `android/app/build.gradle` |
| Android versionCode local | `1` | `9` | Aligné sur le dernier compteur EAS vérifié |
| Android versionCode EAS | `9` | `9` courant, prochain `10` | Source distante, production avec auto-incrément |
| iOS CFBundleShortVersionString | Non généré localement | `1.0.0` au prochain build | Expo CNG dérive cette valeur de `expo.version` |
| iOS buildNumber EAS | `8` | `8` courant, prochain `9` | Compteur distant EAS |

La configuration EAS utilise `appVersionSource: remote` et `autoIncrement: true` pour le profil de production. Expo précise que cette stratégie incrémente `versionCode` Android et `buildNumber` iOS, tandis que l’option `autoIncrement` ne prend pas en charge la version commerciale `expo.version`. La version commerciale reste donc `1.0.0` entre les builds jusqu’à une décision de sortie distincte. [Documentation officielle Expo](https://docs.expo.dev/build-reference/app-versions/).

## Historique EAS et stores

- Dernier build Android EAS retourné : terminé le 9 décembre 2026, version commerciale `0.1.0`, `versionCode 9`, profil production, AAB.
- Aucun build iOS récent n’est retourné par EAS.
- La liste EAS ne permet pas de confirmer si l’AAB Android a été téléversé manuellement en brouillon ou sur une piste interne. Il faut vérifier le plus grand code téléversé dans Play Console avant une future soumission. Le compteur EAS courant est `9` et l’auto-incrément de production produira `10`.

## Affichage de la version

La version est affichée uniquement au pied du Menu, sur une seule ligne centrée : `CampusFlow V1.0.0`. Dans Expo Go (`ExecutionEnvironment.StoreClient`), la source est `Constants.expoConfig?.version` du projet CampusFlow. Dans le build natif, la source prioritaire est `Application.nativeApplicationVersion`, avec la configuration Expo en fallback. Si aucune version projet/native n’est disponible, seul `CampusFlow` est affiché. Le texte utilise la police globale, 12 dp, graisse 500, le token `textSecondary` et aucun conteneur ou fond propre. Le Profil ne comporte pas le footer de version. Le footer Login conserve seulement Privacy Policy et le copyright.

La validation TypeScript, la suite Profil et la résolution de la configuration Expo confirment le code et les métadonnées. Une capture réelle dans Expo Go sur l’émulateur Android confirme maintenant `CampusFlow V1.0.0` sur une ligne au pied du Menu (`docs/captures/version-footer-menu-android.png`). Aucun nouveau build n’a été produit. Le rendu d’un binaire natif et la validation iOS restent à faire.

## Fichiers concernés

- `app.json`
- `android/app/build.gradle`
- `src/components/AppFooter.tsx`
- `src/config/appVersion.ts`
- `src/features/menu/screens/MenuScreen.tsx`
- `src/features/profile/screens/ProfileScreen.tsx`
- `src/features/profile/verify-profile.cjs`
- `docs/RELEASE_CHECKLIST.md`
- `docs/LAUNCH_CHECKLIST.md`

## Vérification complémentaire — 15 décembre 2026

- `app.config.js` et `app.config.ts` sont absents. La configuration effective Expo, résolue avec `npx expo config --type public --json`, annonce `version: 1.0.0` pour iOS et Android.
- Le paquet npm privé reste à `0.1.0`. Il s’agit de la version du paquet JavaScript et elle n’est pas lue par le footer.
- `android/app/build.gradle` et le paquet CampusFlow installé annoncent `versionName 1.0.0` et `versionCode 9`. Le compteur EAS distant relu en lecture seule avec CLI 28.3.1 annonce Android `9` et iOS `8`.
- L’historique EAS relu contient un AAB Android de production terminé le 9 décembre 2026, avec `version 0.1.0` et `versionCode 9`. La prochaine compilation de production devrait conserver la version commerciale `1.0.0` et utiliser `versionCode 10`, sous réserve de vérifier les téléversements Play avant soumission. Aucun build iOS récent n’est recensé dans le rapport antérieur.
- Aucun `Info.plist` iOS n’est suivi dans ce dépôt. La configuration iOS est générée par Expo. Le `CFBundleShortVersionString` attendu au prochain build est `1.0.0`, tandis que le compteur distant `buildNumber` actuel est `8`. Ces valeurs natives n’ont pas été inspectées dans un nouvel artefact iOS.
- Pour la valeur `V54.0.8` observée dans Expo Go, l’origine est établie par le code précédent et les métadonnées ADB : le footer lisait d’abord `Application.nativeApplicationVersion`, qui appartenait à Expo Go (`54.0.8`), avant la configuration CampusFlow (`1.0.0`). Les chaînes `5.0.8` trouvées dans `package-lock.json` appartiennent à des dépendances et ne déterminent pas la version de CampusFlow. Si `V5.0.8` a aussi été observé dans un ancien binaire autonome, celui-ci n’a pas été fourni pour une inspection distincte.
- La confirmation d’absence de soumission reste fondée sur la déclaration du propriétaire, pas sur une lecture Play Console/App Store Connect. Vérifier le plus grand `versionCode` déjà téléversé sur toutes les pistes Play avant tout envoi.
- L’émulateur contient CampusFlow (`1.0.0`, code 9) et Expo Go (`54.0.8`). Ces métadonnées ADB prouvent l’origine de la valeur d’hôte, mais aucune capture n’a été faite après le correctif. Le résultat rendu est testé par les assertions du footer, la validation visuelle reste à faire. Les stores n’ont pas été consultés en direct. Le propriétaire avait confirmé qu’aucune version n’avait été soumise à Google Play et qu’aucun build/version n’existait dans App Store Connect. Aucun build EAS, commit, push ou envoi aux stores n’a été fait.

