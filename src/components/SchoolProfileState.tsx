import React from 'react';
import { Alert, Linking, View } from 'react-native';
import { EmptyState } from '@/components/EmptyState';
import { AppButton } from '@/shared/components';
import { getConfiguredLegalUrl } from '@/config/legalLinks';
import { Text, t, useLanguage } from '@/i18n';

export type SchoolProfileStateKind =
  | 'parent-empty'
  | 'parent-select'
  | 'student-empty'
  | 'student-ambiguous'
  | 'unsupported'
  | 'no-academic-year'
  | 'error';

const copy: Record<SchoolProfileStateKind, { icon: 'children' | 'profile' | 'school' | 'shield'; title: string; description: string }> = {
  'parent-empty': {
    icon: 'children',
    title: 'Aucun enfant associé',
    description: 'Aucun dossier scolaire n’est actuellement associé à votre compte. Veuillez contacter votre établissement pour obtenir de l’aide.',
  },
  'parent-select': {
    icon: 'children',
    title: 'Choisir un profil scolaire',
    description: 'Sélectionnez un enfant dans la carte des profils pour consulter ses informations scolaires.',
  },
  'student-empty': {
    icon: 'profile',
    title: 'Profil scolaire indisponible',
    description: 'Votre dossier scolaire n’est pas actuellement accessible. Veuillez contacter votre établissement.',
  },
  'student-ambiguous': {
    icon: 'profile',
    title: 'Profil scolaire à vérifier',
    description: 'Plusieurs dossiers sont associés à votre compte élève. Votre établissement doit confirmer le bon dossier avant son affichage.',
  },
  unsupported: {
    icon: 'shield',
    title: 'Profil non pris en charge',
    description: 'Ce type de compte ne dispose pas d’un espace mobile famille ou élève.',
  },
  'no-academic-year': {
    icon: 'school',
    title: 'Année scolaire indisponible',
    description: 'Aucune année scolaire active n’est disponible pour cet établissement.',
  },
  error: {
    icon: 'shield',
    title: 'Impossible de charger les dossiers scolaires',
    description: 'Vérifiez votre connexion et réessayez.',
  },
};

export function SchoolProfileState({
  kind,
  darkMode = false,
  errorMessage,
  onRetry,
}: {
  kind: SchoolProfileStateKind;
  darkMode?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
}) {
  const language = useLanguage();
  const content = copy[kind];
  const supportUrl = kind === 'error' || kind === 'no-academic-year' ? undefined : getConfiguredLegalUrl('support');

  const openSupport = () => {
    if (!supportUrl) return;
    void Linking.openURL(supportUrl).catch(() => {
      Alert.alert(t(language, 'Lien indisponible'), t(language, 'Impossible d’ouvrir le lien d’assistance.'));
    });
  };

  return <View style={{ alignItems: 'stretch', gap: 8 }}>
    <EmptyState icon={content.icon} title={content.title} description={kind === 'error' && errorMessage ? errorMessage : content.description} large />
    {kind === 'error' && onRetry ? <AppButton label={t(language, 'Réessayer')} onPress={onRetry} variant="outline" darkMode={darkMode} style={{ alignSelf: 'center', minWidth: 150 }} /> : null}
    {supportUrl ? <AppButton label={t(language, 'Contacter l’assistance')} onPress={openSupport} rightIcon="chevron" variant="secondary" darkMode={darkMode} style={{ alignSelf: 'center', minWidth: 190 }} /> : null}
  </View>;
}
