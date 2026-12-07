import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CampusIcon } from './CampusIcon';
import { getMenuAccountPalette } from '../theme';
import { Text } from '../i18n';
import { useResponsive } from '@/shared/hooks/useResponsive';

type UserProfileCardProps = {
  name: string;
  schoolName: string;
  avatarUrl?: string | null;
  darkMode: boolean;
  onPress?: () => void;
};

/** Shared identity card used by Menu and Profile to keep the exact same visual design. */
export function UserProfileCard({ name, schoolName, avatarUrl, darkMode, onPress }: UserProfileCardProps) {
  const palette = getMenuAccountPalette(darkMode);
  const responsive = useResponsive();
  const entrance = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(enabled => { if (mounted) setReduceMotion(enabled); }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    entrance.stopAnimation();
    if (reduceMotion) {
      entrance.setValue(1);
      return;
    }
    entrance.setValue(0);
    const animation = Animated.timing(entrance, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [entrance, reduceMotion]);

  const animatePress = (toValue: number, duration: number) => Animated.timing(pressScale, { toValue, duration, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  const card = <Animated.View style={[s.shadow, { minHeight: responsive.compact ? 104 : 112, borderRadius: responsive.compact ? 20 : 22, shadowColor: palette.shadow, opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }, { scale: pressScale }] }]}>
    <View style={[s.card, { minHeight: responsive.compact ? 104 : 112, padding: responsive.compact ? 14 : responsive.tablet ? 20 : 18, borderRadius: responsive.compact ? 20 : 22, borderColor: palette.border }]}>
      <LinearGradient colors={[...palette.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={[s.decorLarge, { backgroundColor: palette.decoration }]} />
      <View pointerEvents="none" style={[s.decorSmall, { backgroundColor: palette.decorationStrong }]} />
      <View style={[s.content, { gap: responsive.compact ? 10 : 14 }]}>
        <View style={[s.avatarRing, { borderColor: palette.avatarRing }]}>
          <View style={[s.avatar, { backgroundColor: palette.avatarBackground }]}>
            {avatarUrl ? <Image source={{ uri: avatarUrl }} style={s.avatarImage} resizeMode="cover" /> : <View style={s.avatarFallback}><CampusIcon name="profile" size={39} color={palette.avatarIcon} /></View>}
          </View>
        </View>
        <View style={s.info}>
          <Text style={[s.name, { color: palette.title }]} numberOfLines={2}>{name}</Text>
          <View style={s.schoolRow}><CampusIcon name="school" size={15} color={palette.subtitle} /><Text style={[s.school, { color: palette.subtitle }]} numberOfLines={2}>{schoolName}</Text></View>
        </View>
        {onPress ? <View style={[s.chevronButton, { backgroundColor: palette.chevronBackground, borderColor: palette.chevronBorder }]}><CampusIcon name="chevron" size={20} color={palette.title} /></View> : null}
      </View>
    </View>
  </Animated.View>;

  if (!onPress) return <View accessible accessibilityLabel={`${name}, ${schoolName}`}>{card}</View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={`${name}, ${schoolName}`} onPress={onPress} onPressIn={() => animatePress(0.98, 100)} onPressOut={() => animatePress(1, 180)}>{card}</Pressable>;
}

const s = StyleSheet.create({
  shadow: { width: '100%', minHeight: 112, marginBottom: 25, borderRadius: 22, shadowOpacity: 0.13, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
  card: { position: 'relative', minHeight: 112, padding: 18, borderRadius: 22, borderWidth: 1, overflow: 'hidden', justifyContent: 'center' },
  decorLarge: { position: 'absolute', width: 140, height: 140, borderRadius: 70, right: -42, top: -38 },
  decorSmall: { position: 'absolute', width: 76, height: 76, borderRadius: 38, right: 27, bottom: -45 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarRing: { width: 66, height: 66, borderRadius: 33, borderWidth: 1, padding: 1, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 64, height: 64, borderRadius: 32, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  avatarImage: { width: '100%', height: '100%', borderRadius: 32 },
  avatarFallback: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, minWidth: 0, gap: 4 },
  name: { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  schoolRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 0 },
  school: { flex: 1, minWidth: 0, fontSize: 12, lineHeight: 17 },
  chevronButton: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
