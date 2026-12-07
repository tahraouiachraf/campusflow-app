import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { t, useLanguage } from '@/i18n';
import type { OnboardingStyles } from '../styles/onboarding.styles';

type Props = { count: number; active: number; styles: OnboardingStyles; reduceMotion: boolean; activeColor: string; inactiveColor: string; onSelect: (index: number) => void };

export function OnboardingPagination({ count, active, styles, reduceMotion, activeColor, inactiveColor, onSelect }: Props) {
  const language = useLanguage();
  const progress = useRef(Array.from({ length: count }, () => new Animated.Value(0))).current;
  useEffect(() => {
    progress.forEach((value, index) => {
      if (reduceMotion) value.setValue(index === active ? 1 : 0);
      else Animated.timing(value, { toValue: index === active ? 1 : 0, duration: 230, useNativeDriver: false }).start();
    });
  }, [active, activeColor, inactiveColor, progress, reduceMotion]);

  return <View style={styles.pagination} accessibilityRole="tablist" accessibilityLabel={t(language, 'Présentation de l’application')}>
    {progress.map((value, index) => <Pressable key={index} accessibilityRole="tab" accessibilityLabel={`${t(language, 'Écran')} ${index + 1}`} accessibilityState={{ selected: active === index }} onPress={() => onSelect(index)} style={styles.pageHit}>
      <Animated.View style={[styles.pageTrack, { width: value.interpolate({ inputRange: [0, 1], outputRange: [7, 26] }), backgroundColor: value.interpolate({ inputRange: [0, 1], outputRange: [inactiveColor, activeColor] }) }]} />
    </Pressable>)}
  </View>;
}
