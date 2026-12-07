export type OnboardingStep = {
  title: string;
  description: string;
  pill: string;
  illustration: 'welcome' | 'school-life' | 'communication';
};

export const onboardingSteps: OnboardingStep[] = [
  {
    title: 'Bienvenue sur CampusFlow',
    description: 'Retrouvez toutes les informations scolaires et familiales dans une seule application.',
    pill: 'Votre espace scolaire',
    illustration: 'welcome',
  },
  {
    title: 'Suivez la scolarité de vos enfants',
    description: 'Consultez les emplois du temps, les notes, les absences et toutes les informations importantes.',
    pill: 'Un suivi clair au quotidien',
    illustration: 'school-life',
  },
  {
    title: 'Restez connecté avec votre école',
    description: 'Échangez avec l’établissement, consultez les paiements et recevez les notifications en temps réel.',
    pill: 'Tout reste à portée de main',
    illustration: 'communication',
  },
];
