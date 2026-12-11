import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { CampusIcon } from '@/components/CampusIcon';
import { t, useLanguage } from '@/i18n';
import { getThemeColors, iconSizes, isDarkModeActive, spacing } from '@/theme';
import { AppButton, AppText } from '@/shared/components/AppPrimitives';
import { resolveFeedbackVariant } from '@/shared/utils/feedback';

export type AppErrorVariant = 'error' | 'offline' | 'unauthorized';

type AppErrorStateProps = {
  variant?: AppErrorVariant;
  status?: number;
  confirmedOffline?: boolean;
  title?: string;
  description?: string;
  onRetry?: () => void;
  retrying?: boolean;
  darkMode?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

const copy: Record<AppErrorVariant, { icon: 'shield' | 'school'; title: string; description: string }> = {
  error: { icon: 'school', title: 'Une erreur est survenue.', description: 'Réessayez dans un instant.' },
  offline: { icon: 'school', title: 'Connexion impossible. Vérifiez le réseau et réessayez.', description: 'Vos données déjà affichées restent disponibles.' },
  unauthorized: { icon: 'shield', title: 'Accès refusé. Vérifiez les autorisations de votre compte.', description: 'Cette action n’a pas modifié votre session.' },
};

/** Shared persistent error state. Callers must pass only localized, user-safe copy. */
export function AppErrorState({ variant, status, confirmedOffline = false, title, description, onRetry, retrying = false, darkMode = isDarkModeActive(), compact = false, style }: AppErrorStateProps) {
  const language = useLanguage();
  const palette = getThemeColors(darkMode);
  const deniedMessage = t(language, copy.unauthorized.title);
  const resolvedVariant = resolveFeedbackVariant({ variant, status, confirmedOffline, unauthorizedMessage: title === copy.unauthorized.title || description === copy.unauthorized.title || title === deniedMessage || description === deniedMessage });
  const content = copy[resolvedVariant];
  const resolvedTitle = t(language, title ?? content.title);
  const resolvedDescription = t(language, description ?? content.description);
  return <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[{ alignItems: 'center', gap: compact ? spacing.xs : spacing.sm, padding: compact ? spacing.sm : spacing.card, borderRadius: 16, backgroundColor: palette.surface, borderWidth: 1, borderColor: resolvedVariant === 'unauthorized' ? palette.warning : palette.border }, style]}>
    <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: resolvedVariant === 'unauthorized' ? palette.warningSoft : palette.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
      <CampusIcon name={content.icon} size={iconSizes.lg} color={resolvedVariant === 'unauthorized' ? palette.warning : palette.danger} />
    </View>
    <AppText variant="bodyMedium" tone="primary" darkMode={darkMode} style={{ textAlign: 'center', fontWeight: '700' }}>{resolvedTitle}</AppText>
    {resolvedDescription ? <AppText variant="caption" tone="secondary" darkMode={darkMode} style={{ textAlign: 'center' }}>{resolvedDescription}</AppText> : null}
    {retrying ? <AppText accessibilityLiveRegion="polite" variant="caption" tone="secondary" darkMode={darkMode}>{t(language, 'Actualisation…')}</AppText> : null}
    {onRetry && resolvedVariant !== 'unauthorized' ? <AppButton label={t(language, 'Réessayer')} onPress={onRetry} loading={retrying} disabled={retrying} variant="outline" size="small" darkMode={darkMode} style={{ minWidth: 140, minHeight: 48 }} /> : null}
  </View>;
}

/** Use only when a connectivity probe has confirmed that the device is offline. */
export function AppOfflineState(props: Omit<AppErrorStateProps, 'variant'>) {
  return <AppErrorState {...props} variant="offline" />;
}

/** Accessible wrapper for screen-specific skeletons; decorative skeleton blocks remain hidden from readers. */
export function AppLoadingState({ children, label = 'Chargement…', style }: { children: React.ReactNode; label?: string; style?: StyleProp<ViewStyle> }) {
  const language = useLanguage();
  return <View accessible accessibilityLabel={t(language, label)} accessibilityState={{ busy: true }} style={style}>{children}</View>;
}
