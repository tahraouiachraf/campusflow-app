# Plan d’action — application mobile Manahij

**Emplacement :** `C:\NDev\Projets\reactnative\campusflow-app`  
**Technologie :** Expo + React Native + TypeScript  
**Avancement estimé : 88 %** — parcours natifs branchés sur les API v1, écrans métier séparés, session sécurisée, reçus PDF et alertes locales pour les nouveaux messages pendant l’utilisation ; push en arrière-plan à raccorder au serveur.

## Structure du code mobile

- `src/MobileApp.tsx` : navigation, état de session et chargement des données API.
- `src/screens/` : écrans d’authentification, accueil, élèves, vie scolaire, finances et rapports.
- `src/components/Shared.tsx` : cartes, indicateurs et lignes communes aux pages.
- `src/theme.ts` : couleurs, styles et éléments de présentation partagés.
- `src/api.ts`, `src/types.ts`, `src/utils.ts` : client API, contrats de données et fonctions communes.

## État par statut

| Statut | Éléments |
|---|---|
| **Fait** | Projet Expo configuré, identité visuelle Manahij, navigation mobile, écrans Accueil, Élèves, Finances, Rapports financiers et Portail web. |
| **Fait** | Connexion native à `/api/v1/auth/login`, chargement du profil et des écoles autorisées ; le jeton est conservé dans `expo-secure-store`, vérifié auprès de l’API au redémarrage et supprimé à la déconnexion ou à l’expiration. Le mot de passe n’est jamais enregistré. |
| **Fait** | Accueil, liste/recherche d’élèves, dossier financier, rapports par période, modes de paiement et annulations avec motif chargés depuis l’API. |
| **Fait** | Dossier financier d’un élève sur son propre écran : factures, soldes, paiements et motif des paiements annulés. |
| **Fait** | Reçus PDF récapitulatifs générés depuis les règlements actifs de l’API, enregistrables via l’impression système ou partageables avec le menu natif. Aucun reçu n’est proposé pour un règlement annulé. |
| **Fait** | Notifications locales pour les nouveaux messages détectés pendant que l’application est ouverte, compteur des messages non lus et ouverture directe de la boîte depuis la notification. |
| **À raccorder** | Notifications push quand l’application est fermée : l’API actuelle ne reçoit pas les jetons des appareils et ne déclenche pas d’envoi. Il faut une route d’enregistrement/révocation des jetons et un service d’envoi côté serveur, plus l’identifiant de projet Expo et sa configuration. |
| **Fait** | Onglet Vie scolaire avec une page d’accès et des écrans séparés pour l’emploi du temps, les présences, les notes publiées, le transport par mois (selon le rôle) et les messages reçus. Les pages partagent le même en-tête, les mêmes cartes et les mêmes listes. |
| **Fait** | Configuration de l’adresse de l’école et accès au portail web intégré. |
| **En cours** | Vérifier le démarrage Expo et les parcours sur appareil Android/iOS. |
| **Fait** | API Laravel versionnée `/api/v1` : connexion/déconnexion, profil et écoles, tableau de bord, élèves paginés, dossiers financiers, présences, notes publiées, emplois du temps, transport par mois, boîte de réception et rapports en lecture seule. Contrat : `C:\xampp\htdocs\manahij-school\API-MOBILE-V1.md`. |
| **Fait** | Stockage sécurisé de la session : jeton lié à l’adresse de l’école ; une session d’une autre adresse est supprimée et un jeton expiré est effacé localement. |
| **Fait** | Pagination incrémentale des élèves et messages depuis les métadonnées de l’API, avec chargement « Charger la suite » sans rechargement complet de l’écran. |
| **En attente** | Notifications, tests sur appareils, icônes et builds signés pour distribution. |

## Prochaines étapes

1. Ajouter la route serveur d’enregistrement/révocation des jetons et l’envoi Expo Push après création d’un message ; ajouter aussi l’API « marquer comme lu » pour synchroniser le compteur depuis le mobile.
2. Récupérer/configurer l’identifiant de projet Expo et tester les push sur appareils physiques Android/iOS avec l’URL HTTPS de l’école.
3. Préparer l’icône et les builds signés de préproduction.

## Démarrage local

```bash
npm run typecheck
npx expo start
```

L’onglet **Portail** ouvre l’application web configurée dans les paramètres. Les écrans mobiles lisent les données de l’établissement via l’API v1. Les opérations financières restent en lecture seule dans l’application mobile.

## Responsive — progression au 2026-12-07

- Fait : métriques de breakpoint et hook `useResponsive`; type responsive en paliers dans le composant `Text`; taille d’icônes centralement adaptée; header, navigation, layout tablette, carte utilisateur et EmptyState branchés.
- Vérifié : TypeScript, export Expo Android et captures émulateur aux dimensions logiques 320×566, 411×914, 768×1024, plus texte système 1.3; clair/sombre vérifiés sur les écrans consignés dans `docs/TASKS.md`.
- Fait pendant le contrôle : reset du scroll partagé au changement d’onglet/sous-page dans `MobileApp.tsx`, pour éviter qu’une vue (ex. Vie scolaire) hérite de l’offset de la précédente. Contrôle visuel Android sombre confirmé.
- À faire : parcourir les autres écrans, formulaires, modales et erreurs sur petits/grands écrans; vérifier français/anglais, iOS, iPad, technologies d’assistance et réduction d’animations.
- Statut : en cours, pas de déclaration de conformité responsive globale.

## Navigation et Vie scolaire — progression au 2026-12-07

- Fait dans le code : BottomNavigation garde Home, Enfants, Vie scolaire, Messages et Profil; l’icône Vie scolaire est le chapeau de diplômé. Paiements reste un accès de Menu/Home/dossier enfant, jamais un sixième onglet.
- Fait dans le code : ajout de Paiements au Menu; l’ouverture va directement au dossier financier si l’enfant est déjà sélectionné ou unique, et demande le choix d’un enfant si plusieurs profils ne sont pas encore sélectionnés.
- Fait dans le code : Notes mobile contrôlées par `MOBILE_FEATURES.grades = false`; raccourcis masqués, route protégée, requête API retirée. Les composants/modèles restent disponibles et le portail web n’est pas modifié.
- Fait dans le code : cartes Messages et Notes redondantes retirées du hub Vie scolaire; un aperçu montre jusqu’à trois cours récurrents et un événement d’assiduité si l’API a fourni ces éléments.
- Fait dans le code : calendrier d’assiduité mensuel rendu à partir des événements réellement reçus; jours sans événement restent non classés. Références aux résultats enlevées des textes Home/onboarding.
- Vérifié : TypeScript, export Expo Android et diff check réussis.
- À vérifier : l’émulateur n’a pas chargé ce bundle et ne répond plus aux commandes `input`/`activity`; relancer l’émulateur/app avant captures et essais de clic. Les parcours multi-enfants, iOS, FR/EN, clair/sombre et états métier restent ouverts. Voir `NAV-SCH-01` dans `docs/TASKS.md`.
- Limite des APIs actuelles : l’emploi du temps expose des jours/heures récurrents, mais pas de dates de semaine ni de fuseau horaire établissement; une navigation entre semaines datées n’est donc pas ajoutée. Les écrans n’inventent pas ces données.
