import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, t, useLanguage } from '../i18n';
import { CampusIcon } from './CampusIcon';
import type { CampusIconName } from './CampusIcon';
import { C, makeThemeStyleSheet } from '../theme';
import { useResponsive } from '@/shared/hooks/useResponsive';

export function EmptyState({ icon, title, description, illustration, large = false, compact = false }: { icon: CampusIconName; title: string; description?: string; illustration?: React.ReactNode; large?: boolean; compact?: boolean }) {
  const language = useLanguage();
  const responsive = useResponsive();
  return <View accessibilityRole="summary" style={[s.root, large && s.rootLarge, { paddingHorizontal: responsive.pageGutter, paddingVertical: responsive.compact ? 20 : responsive.tablet ? 34 : 26, gap: responsive.compact ? 8 : 10 }, compact && s.rootCompact]}>
    {illustration ?? <View style={[s.icon, { width: responsive.compact ? 52 : responsive.tablet ? 64 : 60, height: responsive.compact ? 52 : responsive.tablet ? 64 : 60, borderRadius: responsive.compact ? 17 : 19 }]}><CampusIcon name={icon} size={responsive.compact ? 25 : responsive.tablet ? 30 : 28} color={C.blue} /></View>}
    <Text style={s.title}>{t(language, title)}</Text>
    {description ? <Text style={s.description}>{t(language, description)}</Text> : null}
  </View>;
}

const s = makeThemeStyleSheet(StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', paddingVertical: 26, paddingHorizontal: 12, gap: 9 },
  rootLarge: { paddingVertical: 30, paddingHorizontal: 18, gap: 12 },
  rootCompact: { paddingVertical: 0, paddingHorizontal: 0, gap: 8 },
  icon: { width: 60, height: 60, borderRadius: 19, backgroundColor: C.navActive, alignItems: 'center', justifyContent: 'center' },
  title: { color: C.dark, fontSize: 15, fontWeight: '800', lineHeight: 21, textAlign: 'center' },
  description: { color: C.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 300 },
}));
