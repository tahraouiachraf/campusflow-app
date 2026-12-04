import React from 'react';
import { Animated, Easing, View } from 'react-native';
import { useEffect, useRef } from 'react';
import { Text, t, useLanguage } from '../i18n';
import { C, styles, tones } from '../theme';
import { money } from '../api';
import { CampusIcon } from './CampusIcon';
import type { CampusIconName } from './CampusIcon';

export function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <View style={styles.panel}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>; }

export function Metric({ label, value, icon, tone }: { label: string; value: string; icon: string; tone: string }) { const iconName = ({ 'É':'children', '↗':'payments', '↘':'payments', '=':'report', '▤':'receipt', '✓':'shield', '!':'report', 'children':'children', 'school':'school' } as Record<string, CampusIconName>)[icon] ?? 'report'; return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: tones[tone].bg }]}><CampusIcon name={iconName} size={19} color={tones[tone].fg}/></View><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>; }

export function ActivityRow({ title, detail, amount }: { title: string; detail: string; amount: string }) { return <View style={styles.activityRow}><View style={styles.activityMark}><CampusIcon name="receipt" size={18} color={C.green}/></View><View style={{ flex: 1 }}><Text style={styles.activityTitle}>{title}</Text><Text style={styles.activityDetail}>{detail}</Text></View><Text style={styles.activityAmount}>{amount}</Text></View>; }

export function SkeletonBlock({ width = '100%', height = 14, radius = 8 }: { width?: number | `${number}%`; height?: number; radius?: number }) {
  const opacity = useRef(new Animated.Value(0.55)).current;
  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 760, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0.55, duration: 760, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [opacity]);
  return <Animated.View style={{ width, height, borderRadius: radius, backgroundColor: '#E5EBF3', opacity }} />;
}

export function SkeletonRows({ count = 3, leading = false }: { count?: number; leading?: boolean }) {
  return <View style={{ gap: 18, paddingVertical: 8 }}>
    {Array.from({ length: count }, (_, index) => <View key={index} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      {leading ? <SkeletonBlock width={42} height={42} radius={15} /> : null}
      <View style={{ flex: 1, gap: 9 }}><SkeletonBlock width="68%" height={13} /><SkeletonBlock width="46%" height={10} /></View>
      {leading ? <SkeletonBlock width={20} height={20} radius={10} /> : null}
    </View>)}
  </View>;
}

export function ScreenLoadingSkeleton() {
  return <View style={{ flex: 1, width: '100%', maxWidth: 620, alignSelf: 'center', padding: 18, gap: 18 }}>
    <SkeletonBlock width="58%" height={24} radius={10} />
    <View style={{ padding: 18, backgroundColor: C.white, borderRadius: 20, borderWidth: 1, borderColor: C.border, gap: 13 }}>
      <SkeletonBlock width="54%" height={17} />
      <SkeletonBlock width="90%" height={12} />
      <SkeletonBlock width="76%" height={12} />
      <SkeletonRows count={3} leading />
    </View>
    <View style={{ flexDirection: 'row', gap: 12 }}>
      {[0, 1, 2].map(item => <View key={item} style={{ flex: 1, height: 94, padding: 12, backgroundColor: C.white, borderRadius: 17, borderWidth: 1, borderColor: C.border, justifyContent: 'space-between' }}><SkeletonBlock width={34} height={34} radius={12} /><SkeletonBlock width="82%" height={11} /></View>)}
    </View>
  </View>;
}

export function LoadingOrEmpty({ loading }: { loading: boolean }) { const language = useLanguage(); return loading ? <View style={styles.loadingInline}><View style={{ width: '100%', gap: 14 }}><SkeletonBlock width="64%" height={16} /><SkeletonRows count={3} /></View></View> : <Text style={styles.empty}>{t(language,'Aucune donnée financière à afficher.')}</Text>; }
