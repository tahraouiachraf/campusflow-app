import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, PanResponder, ScrollView, View, useWindowDimensions } from 'react-native';
import { Text, t, useLanguage } from '@/i18n';
import { getOnboardingPalette } from '@/theme';
import { onboardingSteps } from '../data/onboarding.data';
import { OnboardingFooter } from '../components/OnboardingFooter';
import { OnboardingHeader } from '../components/OnboardingHeader';
import { OnboardingIllustration } from '../components/OnboardingIllustration';
import { OnboardingPagination } from '../components/OnboardingPagination';
import { createOnboardingStyles } from '../styles/onboarding.styles';

export function OnboardingScreen({ onDone, darkMode = false }: { onDone: () => void; darkMode?: boolean }) {
  const language = useLanguage();
  const { width, height } = useWindowDimensions();
  const compact = width < 365;
  const palette = useMemo(() => getOnboardingPalette(darkMode), [darkMode]);
  const styles = useMemo(() => createOnboardingStyles(palette), [palette]);
  const [active, setActive] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const activeRef = useRef(active);
  const opacity = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const step = onboardingSteps[active];
  const heroHeight = Math.max(196, Math.min(286, height * (height < 700 ? 0.31 : 0.34)));

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(enabled => { if (mounted) setReduceMotion(enabled); }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);

  const goToStep = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(onboardingSteps.length - 1, next));
    activeRef.current = clamped;
    setActive(clamped);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }
    opacity.setValue(0.35);
    translateY.setValue(12);
    const animation = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 260, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 260, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [active, opacity, reduceMotion, translateY]);

  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 22 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25,
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx <= -55) goToStep(activeRef.current + 1);
      else if (gesture.dx >= 55) goToStep(activeRef.current - 1);
    },
  }), [goToStep]);

  const finish = () => onDone();
  const continueOnboarding = () => active < onboardingSteps.length - 1 ? goToStep(active + 1) : finish();

  return <View style={[styles.root, { paddingTop: 4 }]}>
    <View style={styles.frame}>
      <OnboardingHeader styles={styles} palette={palette} reduceMotion={reduceMotion} onSkip={finish} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Animated.View {...panResponder.panHandlers} style={{ opacity, transform: [{ translateY }] }}>
          <OnboardingIllustration step={step} height={heroHeight} compact={compact} styles={styles} palette={palette} reduceMotion={reduceMotion} />
          <View style={styles.copy}>
            <Text style={styles.eyebrow}>{t(language, step.subtitle)}</Text>
            <Text accessibilityRole="header" style={[styles.title, compact && { fontSize: 23, lineHeight: 29 }]}>{t(language, step.title)}</Text>
            <Text style={styles.description}>{t(language, step.description)}</Text>
          </View>
          <OnboardingPagination count={onboardingSteps.length} active={active} styles={styles} reduceMotion={reduceMotion} activeColor={palette.accent} inactiveColor={palette.track} onSelect={goToStep} />
        </Animated.View>
      </ScrollView>
      <OnboardingFooter active={active} lastIndex={onboardingSteps.length - 1} styles={styles} palette={palette} reduceMotion={reduceMotion} onBack={() => goToStep(active - 1)} onContinue={continueOnboarding} />
      <Text accessibilityLiveRegion="polite" style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}>{t(language, step.title)}</Text>
    </View>
  </View>;
}
