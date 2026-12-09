import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, t, useLanguage } from '../i18n';
import { CampusIcon } from './CampusIcon';
import type { CampusIconName } from './CampusIcon';
import { C, radii } from '../theme';
import { useResponsive } from '@/shared/hooks/useResponsive';

export type BottomTab = 'home' | 'students' | 'school' | 'messages' | 'profile';

const items: { key: BottomTab; label: string; icon: CampusIconName }[] = [
  { key: 'home', label: 'Accueil', icon: 'home' },
  { key: 'students', label: 'Enfants', icon: 'children' },
  { key: 'school', label: 'Vie scolaire', icon: 'schoolLife' },
  { key: 'messages', label: 'Messages', icon: 'message' },
  { key: 'profile', label: 'Profil', icon: 'profile' },
];

export function BottomNavigation({ activeTab, onTabPress, unreadMessages = 0, darkMode = false, showStudentsTab = true }: {
  activeTab: BottomTab;
  onTabPress: (tab: BottomTab) => void;
  unreadMessages?: number;
  darkMode?: boolean;
  showStudentsTab?: boolean;
}) {
  const language = useLanguage();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const iconColor = darkMode ? C.navDarkIcon : C.navInactive;
  const visibleItems = showStudentsTab ? items : items.filter(item => item.key !== 'students');
  const indicatorProgress = useRef(new Animated.Value(1)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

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
    indicatorProgress.setValue(0.78);
    Animated.timing(indicatorProgress, {
      toValue: 1,
      duration: 190,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [activeTab, indicatorProgress, reduceMotion]);

  return <View style={[styles.container, darkMode && styles.containerDark, { paddingBottom: insets.bottom > 0 ? insets.bottom : 6 }]}>
    <View style={styles.row}>
      {visibleItems.map(item => {
        const active = activeTab === item.key;
        return <TouchableOpacity
          key={item.key}
          accessibilityRole="tab"
          accessibilityLabel={t(language, item.label)}
          accessibilityState={{ selected: active }}
            activeOpacity={0.82}
          hitSlop={4}
          onPress={() => onTabPress(item.key)}
          style={[styles.tab, { minHeight: responsive.compact ? 61 : 64, paddingHorizontal: responsive.compact ? 0 : 2 }]}
        >
          {active ? <Animated.View
            pointerEvents="none"
            style={[
              styles.activeIndicator,
              darkMode && styles.activeIndicatorDark,
              { opacity: indicatorProgress, transform: [{ scale: indicatorProgress }] },
            ]}
          /> : null}
          <View style={styles.iconBox}>
            <CampusIcon name={item.icon} size={responsive.compact ? 21 : responsive.tablet ? 24 : 23} color={active ? (darkMode ? C.navSelectedDark : C.blue) : iconColor} />
            {item.key === 'messages' && unreadMessages > 0 ? <View style={[styles.badge, darkMode && styles.badgeDark]}>
              <Text style={styles.badgeText}>{unreadMessages > 99 ? '99+' : unreadMessages}</Text>
            </View> : null}
          </View>
          <Text numberOfLines={2} style={[styles.label, darkMode && styles.labelDark, active && styles.labelActive, active && darkMode && styles.labelActiveDark]}>{t(language, item.label)}</Text>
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
    paddingTop: 6,
    paddingHorizontal: 6,
    zIndex: 20,
    ...Platform.select({
      ios: { shadowColor: '#163B75', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 16 },
      android: { elevation: 10 },
      default: {},
    }),
  },
  row: { flexDirection: 'row', alignItems: 'stretch', justifyContent: 'space-between', gap: 0 },
  tab: { position: 'relative', flex: 1, minWidth: 0, minHeight: 58, alignItems: 'center', justifyContent: 'center', paddingVertical: 4, paddingHorizontal: 1, overflow: 'visible' },
  activeIndicator: { ...StyleSheet.absoluteFillObject, borderRadius: 16, backgroundColor: C.navActive },
  activeIndicatorDark: { backgroundColor: C.navActiveDark },
  containerDark: { backgroundColor: '#101F36', borderColor: '#294363' },
  iconBox: { width: '100%', height: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  label: { width: '100%', color: C.navInactive, fontSize: 10.5, lineHeight: 13, fontWeight: '500', textAlign: 'center', includeFontPadding: false },
  labelDark: { color: '#B5C5DA' },
  labelActive: { color: C.blue, fontWeight: '600' },
  labelActiveDark: { color: C.navSelectedDark },
  badge: { position: 'absolute', top: -4, right: -5, minWidth: 19, height: 19, paddingHorizontal: 4, borderRadius: 10, backgroundColor: C.danger, borderWidth: 2, borderColor: C.white, alignItems: 'center', justifyContent: 'center' },
  badgeDark: { borderColor: '#101F36' },
  badgeText: { color: C.white, fontSize: 8, lineHeight: 10, fontWeight: '900' },
});

export default BottomNavigation;
