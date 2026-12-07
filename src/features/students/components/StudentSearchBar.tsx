import React, { useState } from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { CampusIcon } from '@/components/CampusIcon';
import { Text, t, useLanguage } from '@/i18n';
import type { StudentsStyles } from './students.styles';

export function StudentSearchBar({ value, onChange, styles, darkMode }: { value: string; onChange: (value: string) => void; styles: StudentsStyles; darkMode: boolean }) {
  const language = useLanguage();
  const [focused, setFocused] = useState(false);
  return <View style={[styles.search, focused && styles.searchFocused]}>
    <CampusIcon name="search" size={20} color={darkMode ? '#60A5FA' : '#64748B'} />
    <TextInput
      accessibilityLabel={t(language, 'Rechercher un élève')}
      placeholder={t(language, 'Nom, classe ou référence…')}
      placeholderTextColor={darkMode ? '#91A3BC' : '#8493A8'}
      value={value}
      onChangeText={onChange}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={styles.searchInput}
      returnKeyType="search"
      autoCapitalize="none"
      autoCorrect={false}
    />
    {value.length ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Effacer la recherche')} onPress={() => onChange('')} hitSlop={8} style={styles.clearButton}>
      <CampusIcon name="close" size={15} color={darkMode ? '#B4C7E0' : '#64748B'} />
    </TouchableOpacity> : null}
  </View>;
}
