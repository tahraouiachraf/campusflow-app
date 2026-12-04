import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, t, useLanguage } from '../i18n';
import { CampusIcon } from './CampusIcon';
import type { CampusIconName } from './CampusIcon';
import { C, radii } from '../theme';

export type BottomTab = 'home' | 'students' | 'school' | 'messages' | 'profile';

const items: { key: BottomTab; label: string; icon: CampusIconName }[] = [
  { key: 'home', label: 'Accueil', icon: 'home' },
  { key: 'students', label: 'Enfants', icon: 'children' },
  { key: 'school', label: 'Vie scolaire', icon: 'school' },
  { key: 'messages', label: 'Messages', icon: 'message' },
  { key: 'profile', label: 'Profil', icon: 'profile' },
];

export function BottomNavigation({ activeTab, onTabPress, unreadMessages = 0 }: {
  activeTab: BottomTab;
  onTabPress: (tab: BottomTab) => void;
  unreadMessages?: number;
}) {
  const language = useLanguage();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [reduceMotion, setReduceMotion] = useState(false);
  const indicatorProgress = useRef(new Animated.Value(1)).current;
  const iconSize = width < 350 ? 26 : width > 430 ? 28 : 27;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    indicatorProgress.stopAnimation();
    if (reduceMotion) {
      indicatorProgress.setValue(1);
      return;
    }
    indicatorProgress.setValue(0.35);
    Animated.spring(indicatorProgress, { toValue: 1, useNativeDriver: true, stiffness: 250, damping: 23, mass: 0.7 }).start();
  }, [activeTab, indicatorProgress, reduceMotion]);

  return <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 10) }]}>
    <View style={styles.row}>
      {items.map(item => {
        const active = activeTab === item.key;
        return <TouchableOpacity
          key={item.key}
          accessibilityRole="tab"
          accessibilityLabel={t(language, item.label)}
          accessibilityState={{ selected: active }}
          activeOpacity={0.74}
          hitSlop={4}
          onPress={() => onTabPress(item.key)}
          style={styles.tab}
        >
          {active ? <Animated.View pointerEvents="none" style={[styles.activeIndicator, { opacity: indicatorProgress, transform: [{ scale: indicatorProgress }] }]} /> : null}
          <View style={styles.iconBox}>
            <CampusIcon name={item.icon} active={active} size={iconSize} color={active ? C.blue : C.navInactive} />
            {item.key === 'messages' && unreadMessages > 0 ? <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadMessages > 99 ? '99+' : unreadMessages}</Text>
            </View> : null}
          </View>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.label, active && styles.labelActive]}>{t(language, item.label)}</Text>
        </TouchableOpacity>;
      })}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexShrink: 0,
    backgroundColor: C.white,
    borderTopLeftRadius: radii.navTop,
    borderTopRightRadius: radii.navTop,
    borderTopWidth: 1,
    borderColor: C.navBorder,
    paddingTop: 9,
    paddingHorizontal: 8,
    zIndex: 20,
    ...Platform.select({
      ios: { shadowColor: '#163B75', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 16 },
      android: { elevation: 10 },
      default: {},
    }),
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  tab: { flex: 1, flexBasis: '20%', minWidth: 0, minHeight: 70, alignItems: 'center', justifyContent: 'center', paddingVertical: 7, paddingHorizontal: 2, borderRadius: 19 },
  activeIndicator: { ...StyleSheet.absoluteFillObject, borderRadius: 19, backgroundColor: C.navActive },
  iconBox: { width: 38, height: 33, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  label: { maxWidth: '100%', color: C.navInactive, fontSize: 11, lineHeight: 15, fontWeight: '500', textAlign: 'center' },
  labelActive: { color: C.blueDark, fontWeight: '800' },
  badge: { position: 'absolute', top: -4, right: -5, minWidth: 19, height: 19, paddingHorizontal: 4, borderRadius: 10, backgroundColor: C.danger, borderWidth: 2, borderColor: C.white, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: C.white, fontSize: 8, lineHeight: 10, fontWeight: '900' },
});

export default BottomNavigation;
