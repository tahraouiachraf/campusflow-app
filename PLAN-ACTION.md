# Plan d’action — application mobile Manahij

**Emplacement :** `C:\NDev\Projets\reactnative\manahij-app`  
**Technologie :** Expo + React Native + TypeScript  
**Avancement estimé : 65 %** — parcours natifs branchés sur les API v1, avec pagination incrémentale des élèves et messages ; stockage sécurisé persistant et préparation de livraison restent à terminer.

## État par statut

| Statut | Éléments |
|---|---|
| **Fait** | Projet Expo configuré, identité visuelle Manahij, navigation mobile, écrans Accueil, Élèves, Finances, Rapports financiers et Portail web. |
| **Fait** | Connexion native à `/api/v1/auth/login`, chargement du profil et des écoles autorisées ; déconnexion via l’API. Le mot de passe n’est pas conservé et le jeton reste en mémoire jusqu’à la fermeture de l’application. |
| **Fait** | Accueil, liste/recherche d’élèves, dossier financier, rapports par période, modes de paiement et annulations avec motif chargés depuis l’API. |
| **Fait** | Onglet Vie scolaire branché sur l’emploi du temps, les présences et notes de l’élève sélectionné, les messages reçus et le transport par mois lorsque le rôle y est autorisé. |
| **Fait** | Configuration de l’adresse de l’école et accès au portail web intégré. |
| **En cours** | Vérifier le démarrage Expo et les parcours sur appareil Android/iOS. |
| **Fait** | API Laravel versionnée `/api/v1` : connexion/déconnexion, profil et écoles, tableau de bord, élèves paginés, dossiers financiers, présences, notes publiées, emplois du temps, transport par mois, boîte de réception et rapports en lecture seule. Contrat : `C:\xampp\htdocs\manahij-school\API-MOBILE-V1.md`. |
| **En attente** | Ajouter `expo-secure-store` pour conserver le jeton entre les ouvertures ; la dépendance n’était pas disponible dans l’environnement hors ligne, donc le jeton n’est pas stocké sur disque. |
| **Fait** | Pagination incrémentale des élèves et messages depuis les métadonnées de l’API, avec chargement « Charger la suite » sans rechargement complet de l’écran. |
| **En attente** | Stockage sécurisé du jeton, notifications, partage des reçus/PDF, tests sur appareils, icônes et builds signés pour distribution. |

## Prochaines étapes

1. Installer et intégrer `expo-secure-store` lorsque l’accès au registre de paquets est disponible ; migrer le jeton en mémoire vers le stockage chiffré de l’appareil.
2. Ajouter les notifications et le téléchargement/partage des reçus PDF.
3. Tester sur appareils physiques Android/iOS avec l’URL HTTPS de l’école, puis préparer l’icône et les builds signés de préproduction.

## Démarrage local

```bash
npm run typecheck
npx expo start
```

L’onglet **Portail** ouvre l’application web configurée dans les paramètres. Les écrans mobiles lisent les données de l’établissement via l’API v1. Les opérations financières restent en lecture seule dans l’application mobile.
