import React, { useRef } from 'react';
import { Animated, Image, Pressable, View } from 'react-native';
import { CampusIcon } from '@/components/CampusIcon';
import { Text, t, useLanguage } from '@/i18n';
import type { OnboardingPalette } from '@/theme';
import type { OnboardingStyles } from '../styles/onboarding.styles';

type Props = { styles: OnboardingStyles; palette: OnboardingPalette; reduceMotion: boolean; onSkip: () => void };

export function OnboardingHeader({ styles, palette, reduceMotion, onSkip }: Props) {
  const language = useLanguage();
  const scale = useRef(new Animated.Value(1)).current;
  const pressScale = (value: number) => {
    if (reduceMotion) return;
    Animated.spring(scale, { toValue: value, speed: 30, bounciness: 2, useNativeDriver: true }).start();
  };
  return <View style={styles.header}>
    <View style={styles.brand}>
      <View style={styles.logoBadge}><Image source={require('../../../../assets/campusflow-icon.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="CampusFlow" /></View>
      <View style={styles.brandText}>
        <Text style={styles.brandName} numberOfLines={1}>CampusFlow</Text>
        <Text style={styles.brandSubtitle} numberOfLines={1}>{t(language, 'ESPACE FAMILLE')}</Text>
      </View>
    </View>
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'Ignorer')} onPress={onSkip} onPressIn={() => pressScale(0.96)} onPressOut={() => pressScale(1)} style={styles.skipButton}>
        <Text style={[styles.skipText, { color: palette.accent }]}>{t(language, 'Ignorer')}</Text>
      </Pressable>
    </Animated.View>
  </View>;
}
