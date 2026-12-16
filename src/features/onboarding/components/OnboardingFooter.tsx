import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CampusIcon } from '@/components/CampusIcon';
import { Text, t, useLanguage } from '@/i18n';
import type { OnboardingPalette } from '@/theme';
import type { OnboardingStyles } from '../styles/onboarding.styles';

type Props = { active: number; lastIndex: number; styles: OnboardingStyles; palette: OnboardingPalette; reduceMotion: boolean; onBack: () => void; onContinue: () => void };

export function OnboardingFooter({ active, lastIndex, styles, palette, reduceMotion, onBack, onContinue }: Props) {
  const language = useLanguage();
  const scale = useRef(new Animated.Value(1)).current;
  const pressScale = (value: number) => {
    if (reduceMotion) return;
    Animated.spring(scale, { toValue: value, speed: 30, bounciness: 2, useNativeDriver: true }).start();
  };
  const isLast = active === lastIndex;
  return <View style={styles.footer}>
    {active > 0 ? <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'Retour')} onPress={onBack} style={styles.backButton}>
      <CampusIcon name="back" size={20} color={palette.accent} />
    </Pressable> : null}
    <Animated.View style={[{ flex: 1, transform: [{ scale }] }]}>
      <Pressable accessibilityRole="button" onPress={onContinue} onPressIn={() => pressScale(0.98)} onPressOut={() => pressScale(1)} style={styles.nextButton}>
        <LinearGradient pointerEvents="none" colors={[...palette.buttonGradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Text style={styles.nextText}>{t(language, isLast ? 'Commencer' : 'Suivant')}</Text>
        <CampusIcon name={isLast ? 'check' : 'next'} size={19} color={palette.onButton} />
      </Pressable>
    </Animated.View>
  </View>;
}
