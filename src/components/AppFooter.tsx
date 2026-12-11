import React from 'react';
import { Linking, Pressable, StyleSheet, Text as NativeText, View } from 'react-native';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { useLanguage, t } from '@/i18n';
import { APP_NAME } from '@/config/app';
import { getConfiguredLegalUrl, getValidLegalUrl } from '@/config/legalLinks';
import { getLoginPalette, getThemeColors, typography } from '@/theme';

type Props = {
  variant: 'authentication' | 'application';
  darkMode?: boolean;
  privacyPolicyUrl?: string;
  onOpenPrivacy?: (url: string) => void;
};

export function AppFooter({ variant, darkMode = false, privacyPolicyUrl, onOpenPrivacy }: Props) {
  const language = useLanguage();
  const legalUrl = getValidLegalUrl(privacyPolicyUrl) ?? getValidLegalUrl(getConfiguredLegalUrl('privacyPolicy'));
  if (variant === 'application') {
    const version = Application.nativeApplicationVersion || Constants.expoConfig?.version;
    return <NativeText style={[styles.application, { color: getThemeColors(darkMode).textSecondary }]}>{APP_NAME}{version ? ` V${version}` : ''}</NativeText>;
  }
  const palette = getLoginPalette(darkMode);
  const policyLabel = t(language, 'Politique de confidentialité');
  const privacy = legalUrl
    ? <Pressable accessibilityRole="link" onPress={() => onOpenPrivacy ? onOpenPrivacy(legalUrl) : void Linking.openURL(legalUrl)}><NativeText style={[styles.legal, { color: palette.secondary, textDecorationLine: 'underline' }]}>{policyLabel}</NativeText></Pressable>
    : <NativeText style={[styles.legal, { color: palette.secondary }]}>{policyLabel}</NativeText>;
  return <View style={styles.root}>{privacy}<NativeText style={[styles.legal, { color: palette.secondary }]}>© {new Date().getFullYear()} {APP_NAME}</NativeText></View>;
}

const styles = StyleSheet.create({
  root: { width: '100%', alignItems: 'center', gap: 4, marginTop: 22 },
  legal: { fontSize: 13, fontWeight: '400', textAlign: 'center' },
  application: { marginTop: 24, textAlign: 'center', fontSize: typography.size.footer, fontWeight: '500' },
});

