import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { getHeaderPalette } from '@/theme';

type Props = { darkMode: boolean; visible?: boolean; animated?: boolean; intensity?: number; variant?: 'header' | 'card' | 'subtle' };

/** Layered SVG waves for the authenticated app header. Transforms are native-driven. */
export function AnimatedHeaderBackground({ darkMode, visible = true, animated = true, intensity = 1, variant = 'header' }: Props) {
  const { width } = useWindowDimensions();
  const palette = getHeaderPalette(darkMode);
  const [height, setHeight] = useState(variant === 'header' ? 164 : 100);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const primary = useRef(new Animated.Value(0)).current;
  const secondary = useRef(new Animated.Value(0)).current;
  const lower = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const appSubscription = AppState.addEventListener('change', state => setAppActive(state === 'active'));
    return () => { mounted = false; subscription.remove(); appSubscription.remove(); };
  }, []);

  useEffect(() => {
    const values = [primary, secondary, lower, glow];
    values.forEach(value => { value.stopAnimation(); value.setValue(0); });
    if (!visible || !animated || !appActive || reduceMotion) return;
    const loop = (value: Animated.Value, duration: number, delay = 0) => Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(value, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true, isInteraction: false }),
      Animated.timing(value, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true, isInteraction: false }),
    ]));
    const animations = [loop(primary, 8000), loop(secondary, 10000, 900), loop(lower, 12000, 1600), loop(glow, 5000, 500)];
    animations.forEach(animation => animation.start());
    return () => animations.forEach(animation => animation.stop());
  }, [visible, animated, appActive, reduceMotion, primary, secondary, lower, glow]);

  const viewWidth = width + 36;
  const viewHeight = height + 12;
  const compact = variant !== 'header';
  const amplitude = (compact ? 7 : 15) * Math.max(0, intensity);
  const x1 = primary.interpolate({ inputRange: [0, 1], outputRange: [-amplitude, amplitude] });
  const y1 = primary.interpolate({ inputRange: [0, 1], outputRange: [4 * intensity, -4 * intensity] });
  const x2 = secondary.interpolate({ inputRange: [0, 1], outputRange: [8 * intensity, -8 * intensity] });
  const y2 = secondary.interpolate({ inputRange: [0, 1], outputRange: [-6 * intensity, 6 * intensity] });
  const x3 = lower.interpolate({ inputRange: [0, 1], outputRange: [-12 * intensity, 12 * intensity] });
  const y3 = lower.interpolate({ inputRange: [0, 1], outputRange: [3 * intensity, -3 * intensity] });
  const glowScale = glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
  const glowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.65, 0.95] });

  return <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" onLayout={event => setHeight(Math.max(1, event.nativeEvent.layout.height))} style={StyleSheet.absoluteFill}>
    <Animated.View style={[styles.glow, { width: viewWidth * 0.64, height: viewWidth * 0.64, opacity: glowOpacity, transform: [{ translateX: viewWidth * 0.17 }, { translateY: -viewWidth * 0.35 }, { scale: glowScale }] }]} />
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: x1 }, { translateY: y1 }] }]}>
      <Svg width={viewWidth} height={viewHeight} viewBox={`0 0 ${viewWidth} ${viewHeight}`}>
        <Defs>
          <LinearGradient id="headerWavePrimary" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={palette.wavePrimary} stopOpacity="0.8" /><Stop offset="1" stopColor={palette.waveSecondary} stopOpacity="0.45" /></LinearGradient>
          <LinearGradient id="headerWaveSecondary" x1="1" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={palette.waveSecondary} stopOpacity="0.55" /><Stop offset="1" stopColor={palette.wavePrimary} stopOpacity="0.2" /></LinearGradient>
        </Defs>
        <Path d={`M${viewWidth * 0.62} 0 C${viewWidth * 0.71} ${viewHeight * 0.3} ${viewWidth * 0.91} ${viewHeight * 0.04} ${viewWidth} ${viewHeight * 0.24} L${viewWidth} 0 Z`} fill="url(#headerWavePrimary)" />
        <Path d={`M0 ${viewHeight * 0.72} C${viewWidth * 0.21} ${viewHeight * 0.63} ${viewWidth * 0.32} ${viewHeight * 0.83} ${viewWidth * 0.55} ${viewHeight * 0.72} C${viewWidth * 0.77} ${viewHeight * 0.6} ${viewWidth * 0.89} ${viewHeight * 0.84} ${viewWidth} ${viewHeight * 0.7} L${viewWidth} ${viewHeight} L0 ${viewHeight} Z`} fill="url(#headerWaveSecondary)" />
      </Svg>
    </Animated.View>
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: 0.7, transform: [{ translateX: x2 }, { translateY: y2 }] }]}>
      <Svg width={viewWidth} height={viewHeight} viewBox={`0 0 ${viewWidth} ${viewHeight}`}>
        <Path d={`M0 ${viewHeight * 0.8} C${viewWidth * 0.18} ${viewHeight * 0.69} ${viewWidth * 0.37} ${viewHeight * 0.91} ${viewWidth * 0.57} ${viewHeight * 0.78} C${viewWidth * 0.77} ${viewHeight * 0.65} ${viewWidth * 0.9} ${viewHeight * 0.91} ${viewWidth} ${viewHeight * 0.78} L${viewWidth} ${viewHeight} L0 ${viewHeight} Z`} fill={palette.waveBottom} opacity={variant === 'subtle' ? 0.28 : 0.48} />
      </Svg>
    </Animated.View>
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: x3 }, { translateY: y3 }] }]}>
      <Svg width={viewWidth} height={viewHeight} viewBox={`0 0 ${viewWidth} ${viewHeight}`}>
        <Path d={`M0 ${viewHeight * 0.9} C${viewWidth * 0.24} ${viewHeight * 0.82} ${viewWidth * 0.38} ${viewHeight * 0.98} ${viewWidth * 0.62} ${viewHeight * 0.88} C${viewWidth * 0.78} ${viewHeight * 0.82} ${viewWidth * 0.91} ${viewHeight * 0.93} ${viewWidth} ${viewHeight * 0.86} L${viewWidth} ${viewHeight} L0 ${viewHeight} Z`} fill={palette.waveBottom} opacity="0.64" />
      </Svg>
    </Animated.View>
  </View>;
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', top: -40, right: -40, borderRadius: 999, backgroundColor: '#60A5FA', opacity: 0.06 },
});
