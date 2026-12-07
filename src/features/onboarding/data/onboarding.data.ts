export type OnboardingStep = {
  title: string;
  subtitle: string;
  description: string;
  pill: string;
  illustration: 'family' | 'school' | 'messages';
};

export const onboardingSteps: OnboardingStep[] = [
  {
    title: 'Bienvenue sur CampusFlow',
    subtitle: 'VOTRE ESPACE FAMILLE',
    description: 'Retrouvez les informations de votre école et de votre famille dans une seule application.',
    pill: 'Votre espace scolaire',
    illustration: 'family',
  },
  {
    title: 'Suivez la vie scolaire',
    subtitle: 'LE QUOTIDIEN DE VOS ENFANTS',
    description: 'Consultez les emplois du temps, les résultats, les présences et les informations de vos enfants.',
    pill: 'Un suivi clair au quotidien',
    illustration: 'school',
  },
  {
    title: 'Restez en lien avec l’école',
    subtitle: 'UNE ÉCOLE TOUJOURS À VOS CÔTÉS',
    description: 'Retrouvez les messages de l’établissement et consultez les informations de paiement disponibles.',
    pill: 'Tout reste à portée de main',
    illustration: 'messages',
  },
];
