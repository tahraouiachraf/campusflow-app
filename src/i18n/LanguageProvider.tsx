import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { I18nManager, StyleSheet, Text as NativeText, useWindowDimensions } from 'react-native';
import type { TextProps } from 'react-native';
import { useLocales } from 'expo-localization';
import { fontFamilyForWeight, normalizeFontWeight, typography } from '../theme';
import { responsiveFontSize } from '../theme/tokens';
import { STORAGE_KEYS } from '../config/storageKeys';
import en from './translations/en';
import fr from './translations/fr';
import ar from './translations/ar';

export type Language = 'fr' | 'en' | 'ar';
const LanguageContext = createContext<Language>('fr');
const LanguageSetterContext = createContext<(language: Language) => void>(() => undefined);

export function t(language: Language, value: string): string { return language === 'ar' ? (ar[value] ?? fr[value] ?? value) : language === 'fr' ? (fr[value] ?? value) : (en[value] ?? value); }
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locales = useLocales();
  const deviceCode = locales[0]?.languageCode?.toLowerCase();
  const deviceLanguage: Language = deviceCode?.startsWith('ar') ? 'ar' : deviceCode?.startsWith('en') ? 'en' : 'fr';
  const [language, setLanguage] = useState<Language>(deviceLanguage);
  useEffect(() => {
    let alive = true;
    void AsyncStorage.getItem(STORAGE_KEYS.language).then(saved => {
      if (!alive) return;
      const initialLanguage: Language = saved === 'fr' || saved === 'en' || saved === 'ar' ? saved : deviceLanguage;
      setLanguage(initialLanguage);
      I18nManager.allowRTL(true);
      I18nManager.forceRTL(initialLanguage === 'ar');
    }).catch(() => undefined);
    return () => { alive = false; };
  }, []);
  const chooseLanguage = (next: Language) => {
    setLanguage(next);
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(next === 'ar');
    void AsyncStorage.setItem(STORAGE_KEYS.language, next).catch(() => undefined);
  };
  return <LanguageSetterContext.Provider value={chooseLanguage}><LanguageContext.Provider value={language}>{children}</LanguageContext.Provider></LanguageSetterContext.Provider>;
}
export function useLanguage() { return useContext(LanguageContext); }
export function useSetLanguage() { return useContext(LanguageSetterContext); }
export function translateNode(value: React.ReactNode, language: Language): React.ReactNode {
  if (typeof value === 'string') return t(language, value);
  if (Array.isArray(value)) return value.map(child => translateNode(child, language));
  return value;
}
export function Text({ children, ...props }: TextProps) {
  const language = useLanguage();
  const { width, fontScale } = useWindowDimensions();
  const responsiveTextStyle = useMemo(() => {
    const flattened = StyleSheet.flatten(props.style);
    const fontWeight = normalizeFontWeight(flattened?.fontWeight);
    if (!flattened) return { fontFamily: fontFamilyForWeight(fontWeight), fontWeight: undefined };
    const fontSize = typeof flattened.fontSize === 'number' ? responsiveFontSize(flattened.fontSize, width) : undefined;
    const ratio = fontSize && typeof flattened.fontSize === 'number' ? fontSize / flattened.fontSize : 1;
    const lineHeight = typeof flattened.lineHeight === 'number' ? Math.max(fontSize ? fontSize + 3 : 12, Math.round(flattened.lineHeight * ratio * Math.max(1, fontScale))) : undefined;
    return { ...flattened, fontFamily: fontFamilyForWeight(fontWeight), fontWeight: undefined, ...(fontSize ? { fontSize } : {}), ...(lineHeight ? { lineHeight } : {}) };
  }, [props.style, width, fontScale]);
  return <NativeText {...props} style={responsiveTextStyle}>{translateNode(children, language)}</NativeText>;
}











