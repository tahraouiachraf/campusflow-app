import React from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/i18n';
import { AppText } from '@/shared/components';
import * as Application from 'expo-application';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useLanguage, t } from '@/i18n';
import { APP_NAME } from '@/config/app';
import { resolveApplicationVersion } from '@/config/appVersion';
import { getConfiguredLegalUrl, getValidLegalUrl } from '@/config/legalLinks';
import { getLoginPalette, typography } from '@/theme';

type Props = {
  variant: 'authentication' | 'application';
  darkMode: boolean;
  privacyPolicyUrl?: string;
  onOpenPrivacy?: (url: string) => void;
};

export function AppFooter({ variant, darkMode, privacyPolicyUrl, onOpenPrivacy }: Props) {
  const language = useLanguage();
  const legalUrl = getValidLegalUrl(privacyPolicyUrl) ?? getValidLegalUrl(getConfiguredLegalUrl('privacyPolicy'));
  if (variant === 'application') {
    const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
    const version = resolveApplicationVersion(isExpoGo, Application.nativeApplicationVersion, Constants.expoConfig?.version);
    return <AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={1} style={styles.applicationText}>{version ? `${APP_NAME} V${version}` : APP_NAME}</AppText>;
  }
  const palette = getLoginPalette(darkMode);
  const policyLabel = t(language, 'Politique de confidentialité');
  const privacy = legalUrl
    ? <Pressable accessibilityRole="link" onPress={() => onOpenPrivacy ? onOpenPrivacy(legalUrl) : void Linking.openURL(legalUrl)}><Text style={[styles.legal, { color: palette.legalLink, textDecorationLine: 'underline' }]}>{policyLabel}</Text></Pressable>
    : <Text style={[styles.legal, { color: palette.secondary }]}>{policyLabel}</Text>;
  return <View style={styles.root}>{privacy}<Text style={[styles.legal, { color: palette.secondary }]}>© {new Date().getFullYear()} {APP_NAME}</Text></View>;
}

const styles = StyleSheet.create({
  root: { width: '100%', alignItems: 'center', gap: 4, marginTop: 22 },
  legal: { fontSize: 13, fontWeight: '400', textAlign: 'center' },
  applicationText: { width: '100%', textAlign: 'center', fontSize: typography.size.footer, fontWeight: '500', marginTop: 16 },
});

