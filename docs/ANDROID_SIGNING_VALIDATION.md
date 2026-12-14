# CampusFlow — validation signature Android

**Phase 15.1 — 14 décembre 2026**  
**Décision : P0 ouvert; aucun certificat de distribution validé.**

## Configuration avant / après

| Élément | Avant | Après Phase 15.1 |
|---|---|---|
| `buildTypes.debug` | `signingConfigs.debug` | Inchangé : `signingConfigs.debug` |
| `buildTypes.release` | `signingConfigs.debug` (risque de produire un release local signé debug) | `signingConfigs.release` |
| Config `release` | Absente | Déclarée distinctement, sans chemin/secret de keystore dans Git; EAS peut injecter les credentials |
| Credentials locaux | Aucun `credentials.json` dans le projet | `/credentials.json` ignoré par Git; aucune clé créée ou copiée |
| EAS production | `distribution=store`, `credentialsSource=remote`, `autoIncrement=true` | Inchangé et résolu par CLI compatible |

L’assignation release n’utilise plus debug. Le test statique local confirme `release -> signingConfigs.release`, `debug -> signingConfigs.debug`, absence d’assignation `debug` dans le bloc release et exclusion de `credentials.json`. Le build Gradle ne s’est pas configuré jusqu’à la tâche de signature : l’échec du SDK Android intervient d’abord. L’échec explicite de signature local sans credentials est donc attendu mais non observé dans cette session.

La documentation Expo décrit qu’EAS Build récupère les credentials selon `credentialsSource`, puis injecte les paramètres de signature dans Gradle. Cela établit le mécanisme du service, mais ne prouve pas que la clé actuellement liée au projet EAS est la bonne clé d’importation de CampusFlow. Références : [Android build process](https://docs.expo.dev/build-reference/android-builds/) et [EAS credentials](https://docs.expo.dev/app-signing/app-credentials/).

## Certificat et artifact disponibles

- `jarsigner`, `keytool` et EAS CLI sont installés localement; EAS CLI global `20.3.0` ne satisfait pas la contrainte `>=27.11.0` d’eas.json. La résolution de profil/version a été réalisée via un CLI temporaire compatible; aucune mise à jour globale.
- Aucun fichier `.aab` n’est présent dans `android/app/build/outputs` vérifiés; aucun AAB n’a donc pu être inspecté.
- Aucune clé/credential EAS n’a été consultée, téléchargée, remplacée ou générée. Aucun `eas credentials`, `eas build`, `eas submit` ni action Play Console n’a été lancé.
- `versionCode` natif local : 1; numéro EAS distant lu : 9. `applicationId` = `ma.campusflow.app`. Ne pas conclure sur la version réellement livrée avant inspection de l’AAB/Play Console.
- **Risque P0 signature : non résolu** jusqu’à preuve de l’empreinte du certificat de l’AAB réellement destiné à être soumis.

## Procédure pour vérifier le véritable AAB

Utiliser un AAB de production provenant d’un build EAS autorisé, téléchargé dans un emplacement local contrôlé. Ne pas partager l’AAB s’il contient des informations privées et ne jamais afficher de secrets de keystore.

```powershell
jarsigner -verify -verbose -certs .\CampusFlow-production.aab
keytool -printcert -jarfile .\CampusFlow-production.aab
```

1. Confirmer que `jarsigner` indique un AAB signé et valide (aucun avertissement de signature non fiable ne doit être ignoré sans analyse).
2. Lire l’empreinte `SHA-256` du certificat retourné par `keytool`; enregistrer uniquement l’empreinte publique et la version de l’artefact.
3. Dans Play Console → **Configuration > Intégrité de l’application**, comparer au certificat de **clé d’importation** attendu pour les uploads. Le certificat de **signature d’application Play** peut être différent : Google re-signe les APK distribués lorsque Play App Signing est activé. Ne pas comparer le mauvais certificat.
4. Vérifier que l’empreinte n’est pas celle du certificat de debug (`androiddebugkey` / Android Debug) et qu’elle correspond à la clé d’importation déjà enregistrée. Si elle diffère, ne pas uploader; ne pas réinitialiser la clé sans autorisation et procédure Google.
5. Vérifier package `ma.campusflow.app`, `versionCode` attendu (EAS distant 9 au moment de la lecture), permissions, manifeste, build type et flags de production.
6. Consigner hash SHA-256 du fichier AAB, version, empreinte du certificat, source/build ID EAS, et validateur. Ne jamais consigner la clé privée ni les mots de passe.

## Vérifications à terminer avant GO

- [ ] Réparer/configurer le SDK Android pour la fusion release et vérifier `usesCleartextTraffic=false` dans le manifeste fusionné.
- [ ] Lire la configuration Android Credentials dans EAS en lecture seule; confirmer quelle clé est associée au package `ma.campusflow.app`.
- [ ] Générer un build EAS seulement après autorisation distincte; le présent brief interdit d’en lancer un.
- [ ] Exécuter `jarsigner` et `keytool` sur le véritable AAB de distribution.
- [ ] Comparer l’empreinte au certificat de clé d’importation Play et valider la continuité Google Play App Signing.
- [ ] Tester un artifact signé sur Android; ne pas publier avant la clôture des autres risques P0/P1.

Aucun build, upload, publication, reset de clé, génération de clé ou changement de credential n’a été effectué.
