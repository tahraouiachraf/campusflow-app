# CampusFlow — architecture cible et état actuel

## État audité

Application React Native 0.81 / Expo SDK 54 / TypeScript strict. L’entrée Expo est index.ts, qui enregistre src/MobileApp.tsx; App.tsx est un simple relais. MobileApp.tsx contient providers, thème/langue, restauration et expiration de session, appels API, navigation par état, chargement des données et notifications. C’est le principal point de couplage.

Le code est réparti entre src/screens, src/components et les modules racine api.ts, types.ts, utils.ts, theme.ts, i18n.tsx. Le seul service dédié est src/services/receiptPdf.ts. Il n’y a pas de bibliothèque de navigation déclarative : les destinations sont pilotées par les états tab, schoolPage, studentPage, menuOpen et showSettings. Aucune suite de tests ni commande lint n’est déclarée dans package.json.

Les changements Git staged et unstaged préexistants ont été inventoriés et doivent rester intacts; aucune réinitialisation ou remise à zéro ne sera utilisée.

## Architecture cible progressive

src/
  app/                 composition racine et providers
  config/              environnement et constantes de configuration
  navigation/          routes, destinations et contrôleur de navigation
  features/
    auth/ onboarding/ home/ menu/ profile/
    students/ school/ finance/ reports/
  shared/
    components/ hooks/ types/ utils/
  theme/               tokens, palettes et styles
  services/
    http/               client HTTP commun et erreurs réseau
    storage/            session sécurisée et préférences
    notifications/      intégration Expo notifications
  i18n/                 provider et dictionnaires fr/en

Un dossier ne sera ajouté que lorsqu’il reçoit du code réel. Les services métier resteront près de leur feature; les services globaux ne porteront que des préoccupations transversales.

## Principes de migration

- Migrer un lot autonome à la fois; garder des exports de compatibilité tant que les consommateurs ne sont pas basculés.
- Conserver endpoints, payloads, formats et autorisations API.
- Garder les identifiants iOS/Android et l’ID EAS existants.
- Séparer les responsabilités sans changer l’UX ou les flux de session.
- Après chaque lot : npm run typecheck, résolution des imports et test/build pertinent.
- La navigation reste fondée sur le contrôleur local actuel tant que l’ajout d’une bibliothèque n’est pas justifié.

## Correspondance cible

| Actuel | Cible progressive |
|---|---|
| src/app/MobileApp.tsx (façade src/MobileApp.tsx) | AppProviders, MobileAppShell et contrôleur src/navigation/ à extraire |
| src/api.ts | src/services/http/apiClient.ts, types sous src/shared/types/, services auth/school/finance par feature; barrel historique temporaire |
| src/types.ts | src/shared/types/ pour transversaux, puis types métiers dans src/features/*/types/ |
| src/utils.ts | src/shared/utils/ classés par dates, montants, chaînes et présentation |
| src/theme.ts | src/theme/ avec tokens, palettes et styles, puis barrel src/theme.ts |
| src/i18n.tsx | src/i18n/LanguageProvider.tsx, translations/fr.ts, translations/en.ts, barrel historique |
| src/components/Shared.tsx | primitives séparées dans src/shared/components/, barrel temporaire |
| src/screens/*.tsx | src/features/<feature>/screens/ avec composants/hooks/types propres à la feature |

## Risques techniques repérés

- MobileApp.tsx porte une grande quantité d’état et d’effets; déplacer uniquement le fichier ne réduirait pas son couplage.
- apiRequest utilise XMLHttpRequest, adapté à React Native; ne pas remplacer par fetch sans test.
- Les types API et types d’écran sont importés directement par plusieurs écrans.
- theme.ts expose un gros proxy de styles utilisé par presque toutes les vues; le découper requiert un barrel stable.
- L’internationalisation associe dictionnaire, provider et composant Text.
- L’absence de test runner impose de construire d’abord une couverture minimale avant les migrations larges.

## État

- Audit structure/configuration : démarré.
- Documentation : rangée sous docs/ avec README et architecture rédigés.
- TypeScript, Expo config, export Metro Android après déplacement des écrans, du shell et des services métier, et git diff --check passent. Expo Doctor n’est pas installé dans les dépendances; aucun test runner ou linter n’est déclaré.
- Les écrans sont maintenant organisés par feature (auth, onboarding, home, menu, profile, students, school, finance, reports), avec façades de compatibilité sous src/screens. Le point d’entrée est sous src/app. Restent à migrer : services métier, séparation session/app shell et contrôleur de transitions de navigation; les types domaine et styles globaux sont partiellement extraits. Expo signale la convention src/app d’Expo Router, mais expo-router est absent et le point d’entrée personnalisé index.ts reste celui utilisé par les exports.
