import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, t, useLanguage } from '../i18n';
import { CampusIcon } from './CampusIcon';
import type { CampusIconName } from './CampusIcon';
import { C, getThemeColors, isDarkModeActive, makeThemeStyleSheet } from '../theme';
import { useResponsive } from '@/shared/hooks/useResponsive';
import { AppButton } from '@/shared/components/AppPrimitives';

export type EmptyStateVariant = 'neutral' | 'success' | 'warning' | 'danger';
export function EmptyState({ icon, title, description, illustration, large = false, compact = false, actionLabel, onAction, secondaryActionLabel, onSecondaryAction, variant = 'neutral', darkMode }: { icon: CampusIconName; title: string; description?: string; illustration?: React.ReactNode; large?: boolean; compact?: boolean; actionLabel?: string; onAction?: () => void; secondaryActionLabel?: string; onSecondaryAction?: () => void; variant?: EmptyStateVariant; darkMode?: boolean }) {
  const language = useLanguage();
  const responsive = useResponsive();
  const palette = getThemeColors(darkMode ?? isDarkModeActive());
  const tone = variant === 'success' ? palette.success : variant === 'warning' ? palette.warning : variant === 'danger' ? palette.danger : palette.primary;
  const toneBackground = variant === 'success' ? palette.successSoft : variant === 'warning' ? palette.warningSoft : variant === 'danger' ? palette.dangerSoft : palette.primarySoft;
  return <View accessibilityRole="summary" style={[s.root, large && s.rootLarge, { paddingHorizontal: responsive.pageGutter, paddingVertical: responsive.compact ? 20 : responsive.tablet ? 34 : 26, gap: responsive.compact ? 8 : 10 }, compact && s.rootCompact]}>
    {illustration ?? <View style={[s.icon, { width: responsive.compact ? 52 : responsive.tablet ? 64 : 60, height: responsive.compact ? 52 : responsive.tablet ? 64 : 60, borderRadius: responsive.compact ? 17 : 19, backgroundColor: toneBackground }]}><CampusIcon name={icon} size={responsive.compact ? 25 : responsive.tablet ? 30 : 28} color={tone} /></View>}
    <Text style={[s.title, { color: palette.textPrimary, fontSize: 16, lineHeight: 22, fontWeight: '600' }]}>{t(language, title)}</Text>
    {description ? <Text style={[s.description, { color: palette.textSecondary, fontSize: 14, lineHeight: 21 }]}>{t(language, description)}</Text> : null}
    {actionLabel && onAction ? <AppButton label={t(language, actionLabel)} onPress={onAction} variant={variant === 'danger' ? 'danger' : 'primary'} rightIcon="next" style={{ minWidth: 150, minHeight: 48, marginTop: 4 }} /> : null}
    {secondaryActionLabel && onSecondaryAction ? <AppButton label={t(language, secondaryActionLabel)} onPress={onSecondaryAction} variant="outline" style={{ minWidth: 150, minHeight: 48 }} /> : null}
  </View>;
}

/** Canonical name for new call sites; EmptyState remains exported for compatibility. */
export const AppEmptyState = EmptyState;

const s = makeThemeStyleSheet(StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', paddingVertical: 26, paddingHorizontal: 12, gap: 9 },
  rootLarge: { paddingVertical: 30, paddingHorizontal: 18, gap: 12 },
  rootCompact: { paddingVertical: 0, paddingHorizontal: 0, gap: 8 },
  icon: { width: 60, height: 60, borderRadius: 19, backgroundColor: C.navActive, alignItems: 'center', justifyContent: 'center' },
  title: { color: C.dark, fontSize: 15, fontWeight: '800', lineHeight: 21, textAlign: 'center' },
  description: { color: C.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 300 },
}));
