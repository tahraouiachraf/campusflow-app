import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, StyleSheet, TouchableOpacity, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text, t, useLanguage } from '../i18n';
import { getLoadingPalette, styles } from '../theme';
export * from '../shared/components/FinanceComponents';

type SkeletonMotion = { progress: Animated.Value; reduceMotion: boolean; registerSkeleton: () => () => void };
const noopRelease = () => undefined;
const SkeletonMotionContext = createContext<SkeletonMotion>({ progress: new Animated.Value(0), reduceMotion: true, registerSkeleton: () => noopRelease });
const transparentColor = (hex: string) => {
  const match = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex);
  return match ? `rgba(${parseInt(match[1], 16)}, ${parseInt(match[2], 16)}, ${parseInt(match[3], 16)}, 0)` : 'transparent';
};

/** Mount once above the app so all skeletons share one synchronized shimmer loop. */
export function SkeletonAnimationProvider({ children }: { children: React.ReactNode }) {
  const progress = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(true);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const skeletonCount = useRef(0);
  const [hasSkeletons, setHasSkeletons] = useState(false);
  const registerSkeleton = useCallback(() => {
    skeletonCount.current += 1;
    if (skeletonCount.current === 1) setHasSkeletons(true);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      skeletonCount.current = Math.max(0, skeletonCount.current - 1);
      if (skeletonCount.current === 0) setHasSkeletons(false);
    };
  }, []);
  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (alive) setReduceMotion(value); }).catch(() => undefined);
    const motionSubscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const appSubscription = AppState.addEventListener('change', state => setAppActive(state === 'active'));
    return () => { alive = false; motionSubscription.remove(); appSubscription.remove(); };
  }, []);
  useEffect(() => {
    progress.stopAnimation();
    progress.setValue(0);
    if (reduceMotion || !appActive || !hasSkeletons) return;
    const animation = Animated.loop(Animated.timing(progress, {
      toValue: 1, duration: 1600, easing: Easing.linear, useNativeDriver: true, isInteraction: false,
    }));
    animation.start();
    return () => animation.stop();
  }, [appActive, hasSkeletons, progress, reduceMotion]);
  const value = useMemo(() => ({ progress, reduceMotion, registerSkeleton }), [progress, reduceMotion, registerSkeleton]);
  return <SkeletonMotionContext.Provider value={value}>{children}</SkeletonMotionContext.Provider>;
}

export function SkeletonBlock({ width = '100%', height = 14, radius = 8, style }: { width?: number | `${number}%`; height?: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  const { progress, reduceMotion, registerSkeleton } = useContext(SkeletonMotionContext);
  const [measuredWidth, setMeasuredWidth] = useState(typeof width === 'number' ? width : 0);
  const palette = getLoadingPalette();
  useEffect(() => registerSkeleton(), [registerSkeleton]);
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-measuredWidth * 0.65, measuredWidth] });
  return <View
    accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    onLayout={event => setMeasuredWidth(previous => previous === event.nativeEvent.layout.width ? previous : event.nativeEvent.layout.width)}
    style={[{ width, height, borderRadius: radius, backgroundColor: palette.skeleton, overflow: 'hidden' }, style]}
  >
    {!reduceMotion && measuredWidth > 0 ? <Animated.View pointerEvents="none" style={[skeletonStyles.shimmer, { width: Math.max(44, measuredWidth * 0.65), transform: [{ translateX }] }]}>
      <LinearGradient colors={[transparentColor(palette.reflection), palette.reflection, transparentColor(palette.reflection)]} locations={[0, 0.5, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
    </Animated.View> : null}
  </View>;
}

export function SkeletonText({ width = '64%', height = 13, lines = 1, gap = 7, style }: { width?: number | `${number}%`; height?: number; lines?: number; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ gap }, style]} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    {Array.from({ length: lines }, (_, index) => <SkeletonBlock key={index} width={index === lines - 1 && lines > 1 ? '46%' : width} height={height} />)}
  </View>;
}

export function SkeletonAvatar({ size = 44, style }: { size?: number; style?: StyleProp<ViewStyle> }) {
  return <SkeletonBlock width={size} height={size} radius={size / 2} style={style} />;
}

export function SkeletonIcon({ size = 40, radius = 13, style }: { size?: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  return <SkeletonBlock width={size} height={size} radius={radius} style={style} />;
}

export function SkeletonButton({ height = 48, width = '100%', style }: { height?: number; width?: number | `${number}%`; style?: StyleProp<ViewStyle> }) {
  return <SkeletonBlock width={width} height={height} radius={14} style={style} />;
}

export function SkeletonInput({ height = 50, style }: { height?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ gap: 8 }, style]} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><SkeletonBlock width="34%" height={11} /><SkeletonBlock width="100%" height={height} radius={14} /></View>;
}

export function SkeletonImage({ height = 140, radius = 16, style }: { height?: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  return <SkeletonBlock width="100%" height={height} radius={radius} style={style} />;
}

export function SkeletonBadge({ width = 54, height = 23, style }: { width?: number | `${number}%`; height?: number; style?: StyleProp<ViewStyle> }) {
  return <SkeletonBlock width={width} height={height} radius={10} style={style} />;
}

export type SkeletonRowVariant = 'list' | 'student' | 'course' | 'message' | 'grade' | 'attendance' | 'payment';

export function SkeletonRows({ count = 3, leading = false, variant }: { count?: number; leading?: boolean; variant?: SkeletonRowVariant }) {
  const rowVariant = variant ?? (leading ? 'student' : 'list');
  const palette = getLoadingPalette();
  return <View style={skeletonStyles.rows}>
    {Array.from({ length: count }, (_, index) => <View key={index} style={[skeletonStyles.row, { borderBottomColor: palette.border }, rowVariant === 'student' && skeletonStyles.studentRow, rowVariant === 'course' && skeletonStyles.courseRow, rowVariant === 'message' && skeletonStyles.messageRow, rowVariant === 'payment' && skeletonStyles.paymentRow, index === count - 1 && skeletonStyles.lastRow]}>
      {rowVariant === 'student' ? <>
        <SkeletonAvatar size={42} />
        <View style={skeletonStyles.rowCopy}><SkeletonBlock width="66%" height={13} /><SkeletonBlock width="48%" height={10} /></View>
        <SkeletonBlock width={20} height={20} radius={10} />
      </> : null}
      {rowVariant === 'course' ? <>
        <View style={[skeletonStyles.courseTime, { backgroundColor: palette.secondary }]}><SkeletonBlock width="70%" height={10} /><SkeletonBlock width="58%" height={9} /></View>
        <SkeletonBlock width={39} height={39} radius={13} />
        <View style={skeletonStyles.rowCopy}><SkeletonBlock width="68%" height={13} /><SkeletonBlock width="48%" height={10} /></View>
      </> : null}
      {rowVariant === 'message' ? <><SkeletonAvatar size={42} /><View style={skeletonStyles.rowCopy}><SkeletonBlock width="62%" height={13} /><SkeletonBlock width="94%" height={11} /><SkeletonBlock width="42%" height={9} /></View><SkeletonBadge width={30} height={12} /></> : null}
      {rowVariant === 'grade' ? <>
        <View style={skeletonStyles.rowCopy}><SkeletonBlock width="60%" height={13} /><SkeletonBlock width="46%" height={10} /></View>
        <SkeletonBlock width={48} height={25} radius={9} />
      </> : null}
      {rowVariant === 'attendance' ? <>
        <View style={skeletonStyles.rowCopy}><SkeletonBlock width="58%" height={13} /><SkeletonBlock width="42%" height={10} /></View>
        <SkeletonBlock width={62} height={24} radius={10} />
      </> : null}
      {rowVariant === 'payment' ? <>
        <SkeletonBlock width={36} height={36} radius={12} />
        <View style={skeletonStyles.rowCopy}><SkeletonBlock width="64%" height={13} /><SkeletonBlock width="46%" height={10} /></View>
        <SkeletonBlock width={54} height={12} />
      </> : null}
      {rowVariant === 'list' ? <View style={skeletonStyles.rowCopy}><SkeletonBlock width="68%" height={13} /><SkeletonBlock width="46%" height={10} /></View> : null}
    </View>)}
  </View>;
}

export function SkeletonCard({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const palette = getLoadingPalette();
  return <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[skeletonStyles.card, { backgroundColor: palette.surface, borderColor: palette.border }, style]}>{children}</View>;
}

export function SkeletonMetrics({ count = 3 }: { count?: number }) {
  return <View style={skeletonStyles.metrics}>
    {Array.from({ length: count }, (_, index) => <SkeletonCard key={index} style={skeletonStyles.metricCard}><SkeletonBlock width="66%" height={10} /><SkeletonBlock width="84%" height={18} /></SkeletonCard>)}
  </View>;
}

export function SkeletonForm({ count = 3 }: { count?: number }) {
  return <View style={skeletonStyles.form}>
    {Array.from({ length: count }, (_, index) => <View key={index} style={skeletonStyles.formField}><SkeletonBlock width="34%" height={11} /><SkeletonBlock width="100%" height={48} radius={14} /></View>)}
    <SkeletonBlock width="100%" height={50} radius={14} />
  </View>;
}

export function SkeletonList({ count = 3, variant = 'list', style }: { count?: number; variant?: SkeletonRowVariant; style?: StyleProp<ViewStyle> }) {
  return <View style={style} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><SkeletonRows count={count} variant={variant} /></View>;
}

/** Fade real content in after its initial skeleton disappears. */
export function SkeletonFadeIn({ children, style, duration = 200 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; duration?: number }) {
  const { reduceMotion } = useContext(SkeletonMotionContext);
  const opacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion) { opacity.setValue(1); return; }
    opacity.setValue(0);
    const animation = Animated.timing(opacity, { toValue: 1, duration, easing: Easing.out(Easing.cubic), useNativeDriver: true, isInteraction: false });
    animation.start();
    return () => animation.stop();
  }, [duration, opacity, reduceMotion]);
  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}

export function FinanceLoadingSkeleton() {
  return <View style={{ gap: 18 }}>
    <SkeletonCard style={skeletonStyles.studentCard}><SkeletonAvatar size={44} /><View style={skeletonStyles.rowCopy}><SkeletonBlock width="58%" height={14} /><SkeletonBlock width="42%" height={10} /></View></SkeletonCard>
    <SkeletonMetrics count={3} />
    <SkeletonCard><SkeletonBlock width="46%" height={16} /><View style={skeletonStyles.monthGrid}>{Array.from({ length: 4 }, (_, index) => <SkeletonCard key={index} style={skeletonStyles.monthCard}><SkeletonBlock width="55%" height={12} /><SkeletonBlock width="78%" height={16} /><SkeletonText width="65%" height={9} lines={2} /></SkeletonCard>)}</View></SkeletonCard>
    <SkeletonCard><SkeletonBlock width="54%" height={16} /><SkeletonRows variant="payment" count={3} /></SkeletonCard>
  </View>;
}

export function FinanceReportSkeleton() {
  return <View style={{ gap: 16 }}>
    <SkeletonText width="72%" height={12} />
    <View style={skeletonStyles.filters}>{Array.from({ length: 3 }, (_, index) => <SkeletonBadge key={index} width="30%" height={38} />)}</View>
    <SkeletonCard style={skeletonStyles.reportTotal}><SkeletonBlock width="55%" height={11} /><SkeletonBlock width="70%" height={28} /><SkeletonBlock width="49%" height={11} /></SkeletonCard>
    <SkeletonMetrics count={3} />
    <SkeletonCard><SkeletonBlock width="58%" height={16} /><SkeletonRows variant="payment" count={3} /></SkeletonCard>
    <SkeletonCard><SkeletonBlock width="48%" height={16} /><SkeletonRows variant="list" count={3} /></SkeletonCard>
  </View>;
}

export function ScreenLoadingSkeleton() {
  return <View style={skeletonStyles.startup}>
    <SkeletonBlock width="58%" height={24} radius={10} />
    <SkeletonCard>
      <View style={skeletonStyles.studentCard}><SkeletonAvatar size={48} /><SkeletonText width="64%" height={12} lines={2} /></View>
    </SkeletonCard>
    <SkeletonBlock width="38%" height={17} />
    <View style={skeletonStyles.shortcutGrid}>{Array.from({ length: 6 }, (_, index) => <SkeletonCard key={index} style={skeletonStyles.shortcutCard}><SkeletonIcon size={38} /><SkeletonBlock width="76%" height={10} /></SkeletonCard>)}</View>
    <SkeletonCard><SkeletonBlock width="44%" height={16} /><SkeletonRows count={2} variant="course" /></SkeletonCard>
  </View>;
}

export function LoadingOrEmpty({ loading, emptyText = 'Aucune donnée financière à afficher.', error, onRetry }: { loading: boolean; emptyText?: string; error?: string; onRetry?: () => void }) {
  const language = useLanguage();
  const palette = getLoadingPalette();
  if (error) return <View style={[skeletonStyles.error, { backgroundColor: palette.surface, borderColor: palette.border }]}><Text style={styles.error}>{error}</Text>{onRetry ? <TouchableOpacity accessibilityRole="button" onPress={onRetry}><Text style={styles.portalBackText}>{t(language, 'Réessayer')}</Text></TouchableOpacity> : null}</View>;
  if (loading) return <FinanceReportSkeleton />;
  return <Text style={styles.empty}>{t(language, emptyText)}</Text>;
}

const skeletonStyles = StyleSheet.create({
  shimmer: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  rows: { width: '100%' },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E2EAF5' },
  lastRow: { borderBottomWidth: 0 },
  studentRow: { minHeight: 76 },
  courseRow: { minHeight: 76 },
  messageRow: { minHeight: 78 },
  paymentRow: { minHeight: 76 },
  courseTime: { width: 47, height: 47, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 4 },
  rowCopy: { flex: 1, minWidth: 0, gap: 8 },
  card: { width: '100%', padding: 16, borderWidth: 1, borderRadius: 20, gap: 14 },
  metrics: { width: '100%', flexDirection: 'row', gap: 10 },
  metricCard: { flex: 1, minWidth: 0, height: 92, padding: 12, justifyContent: 'space-between' },
  monthSkeleton: { flex: 1, minWidth: 0, minHeight: 148, padding: 12 },
  form: { gap: 14 },
  formField: { gap: 8 },
  studentCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  monthGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  monthCard: { width: '48%', minHeight: 116, padding: 12, gap: 10 },
  filters: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  reportTotal: { minHeight: 112, justifyContent: 'space-between' },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  shortcutCard: { width: '31%', minHeight: 84, padding: 10, alignItems: 'center', justifyContent: 'space-between' },
  startup: { flex: 1, width: '100%', maxWidth: 620, alignSelf: 'center', padding: 18, gap: 18 },
  error: { padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#D76C6C', backgroundColor: '#FFF1F1', gap: 8 },
});
