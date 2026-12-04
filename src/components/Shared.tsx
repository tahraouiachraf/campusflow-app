import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text, t, useLanguage } from '../i18n';
import { C, getLoadingPalette, resolveIconBackground, styles, tones } from '../theme';
import { money } from '../api';
import { CampusIcon } from './CampusIcon';
import type { CampusIconName } from './CampusIcon';

export function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <View style={styles.panel}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>; }

export function Metric({ label, value, icon, tone }: { label: string; value: string; icon: string; tone: string }) { const iconName = ({ 'É':'children', '↗':'payments', '↘':'payments', '=':'report', '▤':'receipt', '✓':'shield', '!':'report', 'children':'children', 'school':'school' } as Record<string, CampusIconName>)[icon] ?? 'report'; return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: resolveIconBackground(tones[tone].bg) }]}><CampusIcon name={iconName} size={19} color={tones[tone].fg}/></View><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>; }

export function ActivityRow({ title, detail, amount }: { title: string; detail: string; amount: string }) { return <View style={styles.activityRow}><View style={styles.activityMark}><CampusIcon name="receipt" size={18} color={C.green}/></View><View style={{ flex: 1 }}><Text style={styles.activityTitle}>{title}</Text><Text style={styles.activityDetail}>{detail}</Text></View><Text style={styles.activityAmount}>{amount}</Text></View>; }

export function SkeletonBlock({ width = '100%', height = 14, radius = 8 }: { width?: number | `${number}%`; height?: number; radius?: number }) {
  const progress = useRef(new Animated.Value(0)).current;
  const [measuredWidth, setMeasuredWidth] = useState(typeof width === 'number' ? width : 0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const palette = getLoadingPalette();

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(enabled => { if (mounted) setReduceMotion(enabled); }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    if (reduceMotion || measuredWidth <= 0) {
      progress.stopAnimation();
      progress.setValue(0);
      return;
    }
    const animation = Animated.loop(Animated.timing(progress, {
      toValue: 1,
      duration: 1650,
      easing: Easing.linear,
      useNativeDriver: true,
    }));
    animation.start();
    return () => animation.stop();
  }, [measuredWidth, progress, reduceMotion]);

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-measuredWidth * 0.65, measuredWidth] });
  return <View
    onLayout={event => setMeasuredWidth(event.nativeEvent.layout.width)}
    style={{ width, height, borderRadius: radius, backgroundColor: palette.skeleton, overflow: 'hidden' }}
  >
    {!reduceMotion && measuredWidth > 0 ? <Animated.View pointerEvents="none" style={[skeletonStyles.shimmer, { width: Math.max(44, measuredWidth * 0.65), transform: [{ translateX }] }]}>
      <LinearGradient colors={[palette.skeleton, palette.reflection, palette.skeleton]} locations={[0, 0.5, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
    </Animated.View> : null}
  </View>;
}

export type SkeletonRowVariant = 'list' | 'student' | 'course' | 'message' | 'grade' | 'attendance' | 'payment';

export function SkeletonRows({ count = 3, leading = false, variant }: { count?: number; leading?: boolean; variant?: SkeletonRowVariant }) {
  const rowVariant = variant ?? (leading ? 'student' : 'list');
  const palette = getLoadingPalette();
  return <View style={skeletonStyles.rows}>
    {Array.from({ length: count }, (_, index) => <View key={index} style={[skeletonStyles.row, { borderBottomColor: palette.border }, rowVariant === 'student' && skeletonStyles.studentRow, rowVariant === 'course' && skeletonStyles.courseRow, rowVariant === 'message' && skeletonStyles.messageRow, rowVariant === 'payment' && skeletonStyles.paymentRow, index === count - 1 && skeletonStyles.lastRow]}>
      {rowVariant === 'student' ? <>
        <SkeletonBlock width={42} height={42} radius={15} />
        <View style={skeletonStyles.rowCopy}><SkeletonBlock width="66%" height={13} /><SkeletonBlock width="48%" height={10} /></View>
        <SkeletonBlock width={20} height={20} radius={10} />
      </> : null}
      {rowVariant === 'course' ? <>
        <View style={[skeletonStyles.courseTime, { backgroundColor: resolveIconBackground(C.navActive) }]}><SkeletonBlock width="70%" height={10} /><SkeletonBlock width="58%" height={9} /></View>
        <SkeletonBlock width={39} height={39} radius={13} />
        <View style={skeletonStyles.rowCopy}><SkeletonBlock width="68%" height={13} /><SkeletonBlock width="48%" height={10} /></View>
      </> : null}
      {rowVariant === 'message' ? <View style={skeletonStyles.rowCopy}><SkeletonBlock width="62%" height={13} /><SkeletonBlock width="94%" height={11} /><SkeletonBlock width="42%" height={9} /></View> : null}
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

export function SkeletonCard({ children, style }: { children: React.ReactNode; style?: object }) {
  const palette = getLoadingPalette();
  return <View style={[skeletonStyles.card, { backgroundColor: palette.surface, borderColor: palette.border }, style]}>{children}</View>;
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

export function FinanceLoadingSkeleton() {
  return <View style={{ gap: 18 }}>
    <SkeletonCard style={skeletonStyles.studentCard}><SkeletonBlock width={44} height={44} radius={15} /><View style={skeletonStyles.rowCopy}><SkeletonBlock width="58%" height={14} /><SkeletonBlock width="42%" height={10} /></View></SkeletonCard>
    <SkeletonMetrics count={3} />
    <SkeletonCard><SkeletonBlock width="38%" height={16} /><SkeletonRows variant="payment" count={3} /></SkeletonCard>
    <SkeletonCard><SkeletonBlock width="54%" height={16} /><SkeletonRows variant="payment" count={3} /></SkeletonCard>
  </View>;
}

export function ScreenLoadingSkeleton() {
  return <View style={skeletonStyles.startup}>
    <SkeletonBlock width="58%" height={24} radius={10} />
    <SkeletonCard>
      <SkeletonBlock width="54%" height={17} />
      <SkeletonBlock width="90%" height={12} />
      <SkeletonBlock width="76%" height={12} />
      <SkeletonRows count={3} variant="student" />
    </SkeletonCard>
    <SkeletonMetrics count={3} />
  </View>;
}

export function LoadingOrEmpty({ loading, emptyText = 'Aucune donnée financière à afficher.', error, onRetry }: { loading: boolean; emptyText?: string; error?: string; onRetry?: () => void }) {
  const language = useLanguage();
  const palette = getLoadingPalette();
  if (loading) return <SkeletonCard><SkeletonBlock width="64%" height={16} /><SkeletonRows variant="payment" count={3} /></SkeletonCard>;
  if (error) return <View style={[skeletonStyles.error, { backgroundColor: palette.surface, borderColor: palette.border }]}><Text style={styles.error}>{error}</Text>{onRetry ? <TouchableOpacity accessibilityRole="button" onPress={onRetry}><Text style={styles.portalBackText}>{t(language, 'Réessayer')}</Text></TouchableOpacity> : null}</View>;
  return <Text style={styles.empty}>{t(language, emptyText)}</Text>;
}

const skeletonStyles = StyleSheet.create({
  shimmer: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  rows: { width: '100%' },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border },
  lastRow: { borderBottomWidth: 0 },
  studentRow: { minHeight: 76 },
  courseRow: { minHeight: 76 },
  messageRow: { minHeight: 78 },
  paymentRow: { minHeight: 76 },
  courseTime: { width: 47, height: 47, borderRadius: 12, backgroundColor: C.navActive, alignItems: 'center', justifyContent: 'center', gap: 4 },
  rowCopy: { flex: 1, minWidth: 0, gap: 8 },
  card: { width: '100%', padding: 16, borderWidth: 1, borderRadius: 20, gap: 14 },
  metrics: { width: '100%', flexDirection: 'row', gap: 10 },
  metricCard: { flex: 1, minWidth: 0, height: 92, padding: 12, justifyContent: 'space-between' },
  form: { gap: 14 },
  formField: { gap: 8 },
  studentCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  startup: { flex: 1, width: '100%', maxWidth: 620, alignSelf: 'center', padding: 18, gap: 18 },
  error: { padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#D76C6C', backgroundColor: '#FFF1F1', gap: 8 },
});
