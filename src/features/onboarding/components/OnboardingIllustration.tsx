import React, { useEffect, useRef } from 'react';
import { Animated, Image, useWindowDimensions, View } from 'react-native';
import { t, useLanguage } from '@/i18n';
import type { OnboardingPalette } from '@/theme';
import type { OnboardingStyles } from '../styles/onboarding.styles';
import type { OnboardingStep } from '../data/onboarding.data';

const illustrations = {
  welcome: require('../../../../assets/onboarding/onboarding-welcome.png'),
  'school-life': require('../../../../assets/onboarding/onboarding-school-life.png'),
  communication: require('../../../../assets/onboarding/onboarding-communication.png'),
} satisfies Record<OnboardingStep['illustration'], number>;

type Props = { step: OnboardingStep; height: number; styles: OnboardingStyles; palette: OnboardingPalette; reduceMotion: boolean };

export function OnboardingIllustration({ step, height, styles, palette, reduceMotion }: Props) {
  const language = useLanguage();
  const { width } = useWindowDimensions();
  const entrance = useRef(new Animated.Value(1)).current;
  const imageWidth = Math.min(width * 0.9, height * 0.98, 420);

  useEffect(() => {
    entrance.stopAnimation();
    if (reduceMotion) {
      entrance.setValue(1);
      return;
    }
    entrance.setValue(0.92);
    const animation = Animated.timing(entrance, { toValue: 1, duration: 260, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [entrance, reduceMotion, step.illustration]);

  return <View style={[styles.hero, { height }]} accessible accessibilityRole="image" accessibilityLabel={t(language, step.pill)}>
    <View pointerEvents="none" style={[styles.heroOrb, { backgroundColor: palette.decoration }]} />
    <View pointerEvents="none" style={[styles.heroRing, { borderColor: palette.decorationLine }]} />
    <View pointerEvents="none" style={[styles.heroSparkle, { backgroundColor: palette.accent }]} />
    <Animated.Image
      source={illustrations[step.illustration]}
      resizeMode="contain"
      fadeDuration={0}
      accessibilityIgnoresInvertColors
      style={[styles.illustration, { width: imageWidth, height }, { opacity: entrance, transform: [{ scale: entrance }] }]}
    />
  </View>;
}
