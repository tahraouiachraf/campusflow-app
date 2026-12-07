import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getBrandBackgroundPalette } from '@/theme';

type Props = { darkMode?: boolean; visible?: boolean; showBase?: boolean };


export function AnimatedBrandBackground({ darkMode = false, visible = true, showBase = true }: Props) {
  const { width, height } = useWindowDimensions();
  const p = getBrandBackgroundPalette(darkMode);
  const drift = useRef(new Animated.Value(0)).current;
  const breath = useRef(new Animated.Value(0)).current;
  const rotation = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(true);
  const [appActive, setAppActive] = useState(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');

  useEffect(() => {
    let mounted = true;
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    AccessibilityInfo.isReduceMotionEnabled().then(v => { if (mounted) setReduceMotion(v); }).catch(() => undefined);
    return () => { mounted = false; sub.remove(); };
  }, []);
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => setAppActive(state === 'active'));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    const values = [drift, breath, rotation];
    values.forEach(v => { v.stopAnimation(); v.setValue(0); });
    if (!visible || !appActive || reduceMotion) return;
    const wave = (v: Animated.Value, duration: number) => Animated.loop(Animated.sequence([1, 0].map(toValue => Animated.timing(v, { toValue, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true, isInteraction: false }))));
    const loops = [wave(drift, 6500), wave(breath, 4200), Animated.loop(Animated.timing(rotation, { toValue: 1, duration: 32000, easing: Easing.linear, useNativeDriver: true, isInteraction: false }))];
    loops.forEach(a => a.start());
    return () => loops.forEach(a => a.stop());
  }, [visible, appActive, reduceMotion, drift, breath, rotation]);

  const size = Math.min(width * 0.76, 420);
  const dy = drift.interpolate({ inputRange: [0, 1], outputRange: [0, 22] });
  const dx = drift.interpolate({ inputRange: [0, 1], outputRange: [0, -12] });
  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const opacity = breath.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] });
  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const orb = (diameter: number) => ({ width: diameter, height: diameter, borderRadius: diameter / 2 });
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.root}>
      {showBase && <LinearGradient colors={p.base} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
      <Animated.View style={[styles.orb, orb(size), { top: -size * 0.44, right: -size * 0.30, opacity, transform: [{ translateY: dy }, { scale }] }]}>
        <LinearGradient colors={p.orb} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[styles.orb, orb(size * 0.42), { top: size * 0.19, right: -size * 0.04, transform: [{ translateX: dx }, { translateY: dy }] }]}>
        <LinearGradient colors={p.small} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[styles.ring, orb(size * 0.68), { top: -size * 0.02, right: -size * 0.12, borderColor: p.ring, transform: [{ rotate }] }]}>
        <View style={[styles.dot, { top: 8, left: '24%', backgroundColor: p.dot }]} />
      </Animated.View>
      <Animated.View style={[styles.orb, orb(size * 0.48), { top: Math.min(height * 0.10, 100), alignSelf: 'center', backgroundColor: p.glow, opacity, transform: [{ scale }] }]} />
      <Animated.View style={[styles.orb, orb(size * 0.9), { bottom: -size * 0.38, left: -size * 0.42, transform: [{ translateY: dy }, { scale }] }]}>
        <LinearGradient colors={p.orb} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[styles.ring, orb(size * 0.65), { bottom: -size * 0.24, left: -size * 0.22, borderColor: p.ring, transform: [{ translateX: dx }] }]} />
      <Animated.View style={[styles.dot, { top: height * 0.18, left: width * 0.12, backgroundColor: p.dot, opacity, transform: [{ translateY: dy }] }]} />
      <Animated.View style={[styles.dot, { bottom: height * 0.15, right: width * 0.12, width: 5, height: 5, backgroundColor: p.dot, transform: [{ translateX: dx }] }]} />
    </View>
  );
}
const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  orb: { position: 'absolute', overflow: 'hidden' },
  ring: { position: 'absolute', borderWidth: 1 },
  dot: { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
});
