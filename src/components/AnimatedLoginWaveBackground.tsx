import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Path, Stop } from 'react-native-svg';
import { getLoginWavePalette } from '@/theme';

const AnimatedView = Animated.View;

/** Quiet, edge-confined waves for the login screen. */
export function AnimatedLoginWaveBackground({ darkMode = false }: { darkMode?: boolean }) {
  const { width, height } = useWindowDimensions();
  const palette = getLoginWavePalette(darkMode);
  const topPrimary = useRef(new Animated.Value(0)).current;
  const topSecondary = useRef(new Animated.Value(0)).current;
  const topAccent = useRef(new Animated.Value(0)).current;
  const bottomPrimary = useRef(new Animated.Value(0)).current;
  const bottomAccent = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(true);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const appSubscription = AppState.addEventListener('change', state => setAppActive(state === 'active'));
    return () => { mounted = false; subscription.remove(); appSubscription.remove(); };
  }, []);

  useEffect(() => {
    const values = [topPrimary, topSecondary, topAccent, bottomPrimary, bottomAccent];
    values.forEach(value => { value.stopAnimation(); value.setValue(0); });
    if (reduceMotion || !appActive) return;

    const durations = [10000, 14000, 18000, 14000, 18000];
    const animations = values.map((value, index) => Animated.loop(Animated.sequence([
      Animated.timing(value, { toValue: 1, duration: durations[index], easing: Easing.inOut(Easing.sin), useNativeDriver: true, isInteraction: false }),
      Animated.timing(value, { toValue: 0, duration: durations[index], easing: Easing.inOut(Easing.sin), useNativeDriver: true, isInteraction: false }),
    ])));
    animations.forEach(animation => animation.start());
    return () => animations.forEach(animation => animation.stop());
  }, [appActive, bottomAccent, bottomPrimary, reduceMotion, topAccent, topPrimary, topSecondary]);

  const motion = (value: Animated.Value, distance = 12) => ({
    transform: [
      { translateX: value.interpolate({ inputRange: [0, 1], outputRange: [-distance, distance] }) },
      { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [-4, 4] }) },
    ],
    opacity: value.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.96, 1, 0.96] }),
  });

  return <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.root}>
    <LinearGradient colors={palette.background} start={{ x: 0, y: 0 }} end={{ x: 0.18, y: 1 }} style={StyleSheet.absoluteFill} />

    <AnimatedView style={[styles.topWave, { width: Math.min(width * 0.72, 290), height: Math.min(Math.max(height * 0.24, 176), 220) }, motion(topPrimary)]}>
      <Svg width="100%" height="100%" viewBox="0 0 290 220" preserveAspectRatio="none">
        <Defs>
          <SvgLinearGradient id="loginTopMain" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={palette.wave} stopOpacity={palette.light ? '0.82' : '0.90'} /><Stop offset="1" stopColor={palette.waveSecondary} stopOpacity={palette.light ? '0.18' : '0.24'} /></SvgLinearGradient>
        </Defs>
        <Path d="M0 0H270C226 48 151 111 0 178Z" fill="url(#loginTopMain)" />
      </Svg>
    </AnimatedView>
    <AnimatedView style={[styles.topSecondary, { width: Math.min(width * 0.59, 235), height: Math.min(Math.max(height * 0.20, 146), 184) }, motion(topSecondary, 10)]}>
      <Svg width="100%" height="100%" viewBox="0 0 235 184" preserveAspectRatio="none">
        <Defs><SvgLinearGradient id="loginTopSecondary" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={palette.waveSecondary} stopOpacity={palette.light ? '0.66' : '0.48'} /><Stop offset="1" stopColor={palette.highlight} stopOpacity={palette.light ? '0.06' : '0.13'} /></SvgLinearGradient></Defs>
        <Path d="M0 0H220C183 43 116 96 0 151Z" fill="url(#loginTopSecondary)" />
      </Svg>
    </AnimatedView>
    <AnimatedView style={[styles.topAccent, { width: Math.min(width * 0.48, 190), height: Math.min(Math.max(height * 0.16, 116), 154) }, motion(topAccent, 8)]}>
      <Svg width="100%" height="100%" viewBox="0 0 190 154" preserveAspectRatio="none">
        <Path d="M0 0H170C137 34 82 76 0 115Z" fill={palette.highlight} fillOpacity={palette.light ? 0.10 : 0.22} />
      </Svg>
    </AnimatedView>

    <AnimatedView style={[styles.bottomWave, { height: Math.min(Math.max(height * 0.14, 100), 126) }, motion(bottomPrimary)]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 126" preserveAspectRatio="none">
        <Defs>
          <SvgLinearGradient id="loginBottomMain" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={palette.waveSecondary} stopOpacity={palette.light ? '0.62' : '0.35'} /><Stop offset="1" stopColor={palette.wave} stopOpacity={palette.light ? '0.30' : '0.72'} /></SvgLinearGradient>
          <SvgLinearGradient id="loginBottomSoft" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={palette.highlight} stopOpacity={palette.light ? '0.16' : '0.28'} /><Stop offset="1" stopColor={palette.waveSecondary} stopOpacity={palette.light ? '0.08' : '0.20'} /></SvgLinearGradient>
        </Defs>
        <Path d="M0 71C59 82 104 79 153 65C211 49 250 44 300 57C340 68 372 74 400 68V126H0Z" fill="url(#loginBottomSoft)" />
        <Path d="M0 91C50 102 96 101 151 87C207 73 252 66 303 79C340 89 374 96 400 88V126H0Z" fill="url(#loginBottomMain)" />
      </Svg>
    </AnimatedView>
    <AnimatedView style={[styles.bottomAccent, { height: Math.min(Math.max(height * 0.11, 78), 100) }, motion(bottomAccent, 8)]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 100" preserveAspectRatio="none">
        <Path d="M0 78C57 87 107 86 159 72C213 58 255 54 305 68C343 79 377 84 400 76" fill="none" stroke={palette.highlight} strokeOpacity={palette.light ? 0.38 : 0.52} strokeWidth="1.2" />
      </Svg>
    </AnimatedView>
  </View>;
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  topWave: { position: 'absolute', top: 0, left: -10 },
  topSecondary: { position: 'absolute', top: 0, left: -10 },
  topAccent: { position: 'absolute', top: 0, left: -8 },
  bottomWave: { position: 'absolute', bottom: 0, left: -8, right: -8 },
  bottomAccent: { position: 'absolute', bottom: 0, left: -8, right: -8 },
});
