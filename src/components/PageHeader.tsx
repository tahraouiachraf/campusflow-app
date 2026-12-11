import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, t, useLanguage } from '@/i18n';
import { CampusIcon } from '@/components/CampusIcon';
import { getThemeColors, radii, spacing } from '@/theme';
import type { AppRoute } from '@/navigation/routes';
import { ROUTE_PRESENTATION } from '@/navigation/routes';

export function PageHeader({ route, darkMode, onBack, trailing }: {
  route: AppRoute;
  darkMode: boolean;
  onBack?: () => void;
  trailing?: React.ReactNode;
}) {
  const language = useLanguage();
  const theme = getThemeColors(darkMode);
  const presentation = ROUTE_PRESENTATION[route];
  return <View style={styles.row}>
    {onBack ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Retour à l’écran précédent')} onPress={onBack} style={[styles.back, { backgroundColor: theme.surface, borderColor: theme.border }]}><CampusIcon name="back" size={20} color={theme.primary}/></TouchableOpacity> : null}
    <View style={styles.copy}>
      <Text numberOfLines={2} style={[styles.title, { color: theme.textPrimary }]}>{t(language, presentation.title)}</Text>
      {presentation.subtitle ? <Text numberOfLines={2} style={[styles.subtitle, { color: theme.textSecondary }]}>{t(language, presentation.subtitle)}</Text> : null}
    </View>
    {trailing ?? (presentation.icon ? <View style={[styles.trailing, { backgroundColor: theme.primarySoft }]}><CampusIcon name={presentation.icon} size={21} color={theme.primary}/></View> : null)}
  </View>;
}

const styles = StyleSheet.create({
  row: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginHorizontal: spacing.page, marginTop: spacing.sm, marginBottom: spacing.section },
  back: { width: 42, height: 42, borderRadius: radii.control, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0 },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '800' },
  subtitle: { fontSize: 13, lineHeight: 19, marginTop: 2 },
  trailing: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
