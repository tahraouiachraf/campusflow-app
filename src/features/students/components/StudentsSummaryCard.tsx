import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CampusIcon } from '@/components/CampusIcon';
import { SkeletonBlock } from '@/components/Shared';
import { Text, t, useLanguage } from '@/i18n';
import { getMenuAccountPalette } from '@/theme';
import type { StudentsStyles } from './students.styles';

export function StudentsSummaryCard({ count, loading, darkMode, styles }: { count: number; loading: boolean; darkMode: boolean; styles: StudentsStyles }) {
  const language = useLanguage();
  const colors = getMenuAccountPalette(darkMode);
  const entrance = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; sub.remove(); };
  }, []);
  useEffect(() => {
    entrance.stopAnimation();
    if (reduceMotion) { entrance.setValue(1); return; }
    entrance.setValue(0);
    const animation = Animated.timing(entrance, { toValue: 1, duration: 230, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [entrance, reduceMotion]);
  return <Animated.View style={[styles.summaryShadow, { opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }), }] }]}>
    <View style={[styles.summary, { borderColor: colors.border }]}>
      <LinearGradient colors={[...colors.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={AnimatedStyleSheetFill} />
      <View pointerEvents="none" style={styles.summaryDecorLarge} />
      <View pointerEvents="none" style={styles.summaryDecorSmall} />
      <View style={styles.summaryContent}>
        <View style={styles.summaryIcon}><CampusIcon name="children" size={25} color={colors.avatarIcon} /></View>
        <View style={styles.summaryCopy}>
          <Text style={styles.summaryEyebrow}>{t(language, 'Espace famille')}</Text>
          <Text style={styles.summaryTitle} numberOfLines={1}>{t(language, 'Votre espace scolaire')}</Text>
          <Text style={styles.summaryDescription} numberOfLines={2}>{t(language, 'Retrouvez ici le suivi scolaire de vos enfants.')}</Text>
        </View>
        <View style={styles.summaryCountWrap}>
          {loading ? <SkeletonBlock width={30} height={24} radius={8} /> : <Text style={styles.summaryCount}>{count}</Text>}
          <Text style={styles.summaryCountLabel}>{t(language, count === 1 ? 'enfant' : 'enfants')}</Text>
        </View>
      </View>
    </View>
  </Animated.View>;
}

const AnimatedStyleSheetFill = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const;
