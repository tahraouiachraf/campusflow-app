import React from 'react';
import type { StudentsStyles } from './students.styles';
import { getStudentsPalette } from '@/theme';
import { AppSearchInput } from '@/shared/components';
import { t, useLanguage } from '@/i18n';

export function StudentSearchBar({ value, onChange, styles, darkMode }: { value: string; onChange: (value: string) => void; styles: StudentsStyles; darkMode: boolean }) {
  const language = useLanguage();
  const palette = getStudentsPalette(darkMode);
  return <AppSearchInput
    value={value}
    onChangeText={onChange}
    accessibilityLabel={t(language, 'Rechercher un élève')}
    clearLabel={t(language, 'Effacer la recherche')}
    placeholder={t(language, 'Nom, classe ou référence…')}
    placeholderTextColor={palette.placeholder}
    iconColor={palette.accent}
    focusColor={palette.accent}
    darkMode={darkMode}
    style={styles.search}
    inputStyle={styles.searchInput}
    returnKeyType="search"
    autoCapitalize="none"
    autoCorrect={false}
  />;
}
