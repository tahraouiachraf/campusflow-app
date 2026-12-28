# Rapport d’audit mobile CampusFlow

## Périmètre et méthode

Audit statique du projet React Native / Expo SDK 54 situé dans `C:\NDev\Projets\reactnative\manahij-app`. Le dépôt était propre sur `develop` avant les corrections. Les versions déclarées sont Expo `~54.0.35` et React Native `0.81.5`.

L’application a été vérifiée par les scripts déjà déclarés dans `package.json`, le contrôle TypeScript, le contrôle Expo des dépendances, la configuration publique Expo et un essai Android Prebuild. Aucune API de production n’a été appelée. Aucun appareil iOS ou Android n’a été utilisé.

## Résumé des corrections

- Ajout de l’arabe aux locales Android natives et aux ressources Gradle.
- Ajout de 32 traductions arabes manquantes relevées parmi les clés littérales utilisées dans les écrans.
- Extension du vérificateur i18n à l’arabe : 200 clés littérales examinées.
- Rechargement natif après sauvegarde lorsqu’un changement de langue modifie le sens RTL/LTR. La direction LTR désactive explicitement RTL natif afin que la locale du téléphone arabe ne force pas le rendu des langues française/anglaise. Le chargement initial répare aussi une divergence entre langue sauvegardée et direction native.
- Suppression de la lecture redondante de la langue dans la restauration de session de `MobileApp`; `LanguageProvider` reste responsable de la préférence de langue.
- Mise à jour de deux vérificateurs statiques dont les motifs correspondaient à d’anciennes structures de composants, sans modifier les composants testés.

## Résultats par point

| Point | Statut | Résultat et vérifications restantes |
| --- | --- | --- |
| 1. Locales Android et cohérence Expo | **Corrigé – validation sur appareil nécessaire** | `app.json` contient `fr`, `en`, `ar`; Prebuild a généré ces trois locales dans `locales_config.xml` et ajouté `ar` aux ressources Gradle. Le manifeste référence `@xml/locales_config`. Le changement de langue Android et la langue d’application iOS restent à valider sur appareils. |
| 2. Dictionnaires et contrôle i18n | **Corrigé et testé** | `verify-i18n.cjs` vérifie maintenant `fr`, `en`, `ar`; les 200 clés littérales sont couvertes. `npm run test:i18n` passe. Les appels de traduction construits dynamiquement ne sont pas couverts par l’extraction statique. |
| 3. Changement RTL/LTR et persistance | **Corrigé – validation sur appareil nécessaire** | `allowRTL` et `forceRTL` suivent maintenant explicitement la langue app (`true` uniquement pour l’arabe). La préférence est persistée avant la mise à jour du contexte; `reloadAppAsync` n’est appelé que si `I18nManager.isRTL` diffère de la direction attendue. La même correction s’applique au démarrage, y compris en cas d’échec de lecture AsyncStorage. Les scénarios natifs Android/iOS restent à confirmer sur appareils. |
| 4. Isolation des données et permissions | **À vérifier côté backend** | L’audit mobile ne peut pas garantir l’isolation école/année/parent/élève/enseignant/administrateur. Les permissions doivent être imposées par l’API. Il faut un environnement de test autorisé, des comptes de démonstration et des essais côté serveur. |
| 5. Signature et publication | **À vérifier dans Google Play Console** | Le certificat de l’AAB et son empreinte Play App Signing ne sont pas établis par une inspection du code. Aucune publication ni soumission n’a été effectuée. |
| 6. Accessibilité | **En attente de validation fonctionnelle** | Les composants exposent déjà des rôles et libellés d’accessibilité dans plusieurs parcours, mais aucun essai TalkBack/VoiceOver, cible tactile réelle ou grande taille de police n’a été effectué pendant cet audit. Vérification appareil nécessaire. |
| 7. Devoirs et notes désactivés | **En attente de validation fonctionnelle** | Les drapeaux de production gardent les notes désactivées et les devoirs masqués. Ce comportement est cohérent avec le commentaire et les profils EAS; confirmer le choix produit avant toute activation. |

## Validation technique

### Réussie

- `npm run typecheck`
- `npm run test:api-client` — 11 assertions
- `npm run test:server-url` — 8 assertions
- `npm run test:navigation` — 25 vérifications
- `npm run test:auth` — 14 assertions
- `npm run test:home` — 25 assertions
- `npm run test:school` — vérifications planning/assiduité et scénarios de régression
- `npm run test:finance` — 16 assertions
- `npm run test:messages` — 33 assertions
- `npm run test:profile` — 43 assertions
- `npm run test:feedback` — 33 assertions
- `npm run test:contrast`
- `npm run test:i18n` — 200 clés littérales, dictionnaire arabe inclus
- `npm run test:language-direction` — six transitions de langue, surcharge de la locale appareil, ordre de persistance, garde de rechargement et actualisation des styles texte
- `npm run test:homework` — 81 assertions
- `npm run test:theme`
- `npm run test:typography`
- `npm run test:announcements`
- `npx expo install --check` — dépendances à jour
- `npx expo config --type public` — configuration Expo chargée, langues iOS/Android `fr`, `en`, `ar`
- `npx expo prebuild --platform android --no-install` — terminé avec succès et génération des locales arabes
- `git diff --check` — aucun espace fautif signalé

Deux scripts (`test:profile` et `test:feedback`) ont d’abord échoué sur des expressions régulières périmées qui attendaient l’ancienne structure de composants. Leurs assertions ont été adaptées au code actuel, puis les deux scripts ont réussi. Aucun échec fonctionnel correspondant n’a été observé dans les composants.

### Non exécutée ou bloquée

- **ESLint :** aucun script ESLint n’est défini dans `package.json`.
- **Tests unitaires au sens runner :** aucun runner Jest/Vitest n’est configuré; les scripts existants sont des vérificateurs Node ciblés et ont tous été exécutés.
- **Expo Doctor :** absent de `node_modules`; la tentative via `npx` n’a pas abouti et a été interrompue. Le contrôle local `expo install --check` a réussi.
- **Compilation Android locale :** non tentée jusqu’au bout; `ANDROID_HOME` et `ANDROID_SDK_ROOT` sont absents et `adb` n’est pas disponible dans le PATH.
- **iOS natif :** aucun dossier iOS natif n’est présent dans le dépôt et l’hôte est Windows; Xcode/simulateur iOS ne sont pas disponibles.
- **Backend, rôles réels, certificat publié et Google Play Console :** accès et preuves nécessaires non fournis dans le cadre de cet audit.

## Point bloquant apparu pendant la vérification Prebuild

Prebuild a régénéré plusieurs fichiers Android hors du périmètre, notamment des icônes/ressources de splash et `MainActivity.kt`. Il a aussi réinitialisé `versionCode` de `9` à `1` et ajouté une seconde ligne identique `resourceConfigurations += ["fr", "en", "ar"]`. Ces effets ne doivent pas être considérés comme une configuration finale prête à publier.

La tentative de restauration globale du dossier `android` a été rejetée par le contrôle automatique, car elle incluait `git restore` sur tout le dossier et `git clean` des fichiers non suivis. Le nettoyage de ces effets Prebuild reste donc bloqué en attente d’une autorisation explicite. Aucun commit, push, build distant ou déploiement n’a été effectué.

## Conclusion

Les corrections i18n et RTL côté code passent les vérifications disponibles. L’arabe a été généré par Prebuild, mais l’état Android contient encore les effets secondaires décrits ci-dessus; il faut les réconcilier et préserver le `versionCode` avant une compilation. La sécurité backend, la signature de publication, l’accessibilité réelle et les parcours iOS/Android doivent encore être validés dans leurs environnements respectifs.
