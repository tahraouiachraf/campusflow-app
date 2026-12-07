import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, PanResponder, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, t, useLanguage } from '@/i18n';
import { getOnboardingPalette } from '@/theme';
import { AnimatedBrandBackground } from '@/components/AnimatedBrandBackground';
import { onboardingSteps } from '../data/onboarding.data';
import { OnboardingFooter } from '../components/OnboardingFooter';
import { OnboardingHeader } from '../components/OnboardingHeader';
import { OnboardingIllustration } from '../components/OnboardingIllustration';
import { OnboardingPagination } from '../components/OnboardingPagination';
import { createOnboardingStyles } from '../styles/onboarding.styles';

export function OnboardingScreen({ onDone, darkMode = false }: { onDone: () => void; darkMode?: boolean }) {
  const language = useLanguage();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const compact = width < 365;
  const palette = useMemo(() => getOnboardingPalette(darkMode), [darkMode]);
  const styles = useMemo(() => createOnboardingStyles(palette), [palette]);
  const [active, setActive] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [scrollHeight, setScrollHeight] = useState(0);
  const activeRef = useRef(active);
  const directionRef = useRef(1);
  const opacity = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const step = onboardingSteps[active];
  const heroHeight = Math.max(180, Math.min(340, (scrollHeight || height * 0.55) * 0.43));

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(enabled => { if (mounted) setReduceMotion(enabled); }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);

  const goToStep = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(onboardingSteps.length - 1, next));
    if (clamped === activeRef.current) return;
    directionRef.current = clamped > activeRef.current ? 1 : -1;
    activeRef.current = clamped;
    setActive(clamped);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);
      translateY.setValue(0);
      translateX.setValue(0);
      return;
    }
    opacity.setValue(0.5);
    translateX.setValue(18 * directionRef.current);
    translateY.setValue(6);
    const animation = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 260, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 260, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: 0, duration: 260, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [active, opacity, reduceMotion, translateX, translateY]);

  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 22 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25,
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx <= -55) goToStep(activeRef.current + 1);
      else if (gesture.dx >= 55) goToStep(activeRef.current - 1);
    },
  }), [goToStep]);

  const finish = () => onDone();
  const continueOnboarding = () => active < onboardingSteps.length - 1 ? goToStep(active + 1) : finish();

  return <View style={[styles.root, { paddingTop: insets.top + 4 }]}>
    <AnimatedBrandBackground darkMode={darkMode} showBase={false} />
    <View style={styles.frame}>
      <OnboardingHeader styles={styles} palette={palette} reduceMotion={reduceMotion} onSkip={finish} />
      <ScrollView onLayout={event => { const nextHeight = event.nativeEvent.layout.height; setScrollHeight(previous => Math.abs(previous - nextHeight) > 1 ? nextHeight : previous); }} style={{ flex: 1 }} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Animated.View {...panResponder.panHandlers} style={[styles.slide, { opacity, transform: [{ translateX }, { translateY }] }]}>
          <OnboardingIllustration step={step} height={heroHeight} styles={styles} palette={palette} reduceMotion={reduceMotion} />
          <OnboardingPagination count={onboardingSteps.length} active={active} styles={styles} reduceMotion={reduceMotion} activeColor={palette.accent} inactiveColor={palette.track} onSelect={goToStep} />
          <View style={styles.copy}>
            <Text accessibilityRole="header" style={[styles.title, compact && { fontSize: 23, lineHeight: 29 }]}>{t(language, step.title)}</Text>
            <Text style={styles.description}>{t(language, step.description)}</Text>
          </View>
        </Animated.View>
      </ScrollView>
      <OnboardingFooter active={active} lastIndex={onboardingSteps.length - 1} styles={styles} palette={palette} reduceMotion={reduceMotion} onBack={() => goToStep(active - 1)} onContinue={continueOnboarding} />
      <Text accessibilityLiveRegion="polite" style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}>{t(language, step.title)}</Text>
    </View>
  </View>;
}
