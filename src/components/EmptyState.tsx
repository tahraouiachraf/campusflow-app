import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, t, useLanguage } from '../i18n';
import { CampusIcon } from './CampusIcon';
import type { CampusIconName } from './CampusIcon';
import { C, makeThemeStyleSheet } from '../theme';

export function EmptyState({ icon, title, description }: { icon: CampusIconName; title: string; description?: string }) {
  const language = useLanguage();
  return <View accessibilityRole="summary" style={s.root}>
    <View style={s.icon}><CampusIcon name={icon} size={28} color={C.blue} /></View>
    <Text style={s.title}>{t(language, title)}</Text>
    {description ? <Text style={s.description}>{t(language, description)}</Text> : null}
  </View>;
}

const s = makeThemeStyleSheet(StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', paddingVertical: 26, paddingHorizontal: 12, gap: 9 },
  icon: { width: 60, height: 60, borderRadius: 19, backgroundColor: C.navActive, alignItems: 'center', justifyContent: 'center' },
  title: { color: C.dark, fontSize: 15, fontWeight: '800', lineHeight: 21, textAlign: 'center' },
  description: { color: C.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 300 },
}));
