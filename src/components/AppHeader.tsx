import React, { useRef } from 'react';
import { Animated, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, t, useLanguage } from '../i18n';
import { CampusIcon } from './CampusIcon';
import { C, getHeaderPalette } from '../theme';
import { useResponsive } from '@/shared/hooks/useResponsive';

type Props = {
  schoolName: string;
  yearName: string;
  unreadMessages: number;
  showActions: boolean;
  darkMode?: boolean;
  onMenu: () => void;
  onMessages: () => void;
};

export function BrandHeader({ action, darkMode = false, schoolName, yearName }: { action?: React.ReactNode; darkMode?: boolean; schoolName?: string; yearName?: string }) {
  const language = useLanguage();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const palette = getHeaderPalette(darkMode);
  return <LinearGradient colors={[...palette.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.8 }} style={[s.brandRoot, (schoolName || yearName) && s.brandRootWithMeta, { minHeight: (responsive.compact ? 92 : 98) + insets.top, paddingHorizontal: responsive.pageGutter, paddingTop: insets.top + (responsive.compact ? 8 : 10), paddingBottom: responsive.compact ? 8 : 10, gap: (schoolName || yearName) ? (responsive.compact ? 6 : 9) : 0 }]}>
    <View pointerEvents="none" style={[s.waveBack, { backgroundColor: palette.wave }]} />
    <View pointerEvents="none" style={[s.waveFront, { backgroundColor: darkMode ? '#0B1220' : '#F2F6FC' }]} />
    <View style={[s.row, { gap: responsive.compact ? 8 : 11 }]}>
      <View style={[s.logoBadge, responsive.compact && s.logoBadgeCompact]}><Image source={require('../../assets/campusflow-icon.png')} style={responsive.compact ? s.logoCompact : s.logo} resizeMode="contain" accessibilityLabel="CampusFlow" /></View>
      <View style={s.brand}>
        <Text style={s.title}>CampusFlow</Text>
        <Text style={s.subtitle}>{t(language, 'ESPACE FAMILLE')}</Text>
      </View>
      {action}
    </View>
    {schoolName || yearName ? <View style={s.meta}>
      <CampusIcon name="school" size={16} color="#D8E8FF" />
      {schoolName ? <Text numberOfLines={1} style={s.school}>{schoolName}</Text> : null}
      {yearName ? <Text numberOfLines={1} style={s.year}>{yearName}</Text> : null}
    </View> : null}
  </LinearGradient>;
}

export function AppHeader({ schoolName, yearName, unreadMessages, showActions, darkMode = false, onMenu, onMessages }: Props) {
  const language = useLanguage();
  const responsive = useResponsive();
  return <View style={[s.root, darkMode && s.rootDark]}>
    <BrandHeader darkMode={darkMode} schoolName={schoolName} yearName={yearName} action={showActions ? <>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Messages')} onPress={onMessages} style={[s.action, { backgroundColor: getHeaderPalette(darkMode).actionBackground, borderColor: getHeaderPalette(darkMode).actionBorder }, responsive.compact && s.actionCompact]}>
          <CampusIcon name="bell" size={22} color={C.white} />
          {unreadMessages > 0 ? <View style={s.badge}><Text style={s.badgeText}>{unreadMessages > 99 ? '99+' : unreadMessages}</Text></View> : null}
        </TouchableOpacity>
        <MenuToggleButton open={false} onPress={onMenu} compact={responsive.compact} darkMode={darkMode} />
      </> : null} />
  </View>;
}

export function MenuToggleButton({ open, onPress, compact = false, darkMode = false }: { open: boolean; onPress: () => void; compact?: boolean; darkMode?: boolean }) {
  const language = useLanguage();
  const scale = useRef(new Animated.Value(1)).current;
  const palette = getHeaderPalette(darkMode);
  const animateScale = (toValue: number) => Animated.spring(scale, {
    toValue,
    speed: 30,
    bounciness: 2,
    useNativeDriver: true,
  }).start();

  return <Animated.View style={{ transform: [{ scale }] }}>
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={t(language, open ? 'Fermer le menu' : 'Ouvrir le menu')}
      accessibilityState={{ expanded: open }}
      onPress={onPress}
      onPressIn={() => animateScale(0.94)}
      onPressOut={() => animateScale(1)}
      activeOpacity={1}
      style={[s.action, { backgroundColor: palette.actionBackground, borderColor: palette.actionBorder }, compact && s.actionCompact]}
    >
      <CampusIcon name={open ? 'close' : 'menu'} menuOpen={open} size={24} color={C.white} />
    </TouchableOpacity>
  </Animated.View>;
}

const s = StyleSheet.create({
  root: { backgroundColor: '#2563EB' },
  rootDark: { backgroundColor: '#1E3A5F' },
  brandRoot: { minHeight: 92, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, justifyContent: 'center', overflow: 'hidden' },
  brandRootWithMeta: { paddingTop: 10, paddingBottom: 13, gap: 9 },
  waveBack: { position: 'absolute', bottom: -31, left: -16, width: '108%', height: 40, borderTopLeftRadius: 70, borderTopRightRadius: 90, transform: [{ rotate: '-2deg' }] },
  waveFront: { position: 'absolute', bottom: -45, left: -20, width: '112%', height: 40, borderTopLeftRadius: 90, borderTopRightRadius: 65, opacity: 0.3, transform: [{ rotate: '1.4deg' }] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11, zIndex: 1 },
  logoBadge: { width: 46, height: 46, borderRadius: 15, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  logoBadgeCompact: { width: 40, height: 40, borderRadius: 13 },
  logo: { width: 37, height: 37, borderRadius: 11 },
  logoCompact: { width: 32, height: 32, borderRadius: 10 },
  brand: { flex: 1, minWidth: 0 },
  title: { color: C.white, fontSize: 20, fontWeight: '800', letterSpacing: 0.1 },
  subtitle: { color: '#D8E8FF', fontSize: 11, lineHeight: 16, letterSpacing: 1.2, fontWeight: '700' },
  action: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFFFFF20', borderWidth: 1, borderColor: '#FFFFFF35', alignItems: 'center', justifyContent: 'center' },
  // Keep the 44 pt/dp minimum touch target even on compact devices.
  actionCompact: { width: 44, height: 44, borderRadius: 14 },
  meta: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: '#FFFFFF25', paddingTop: 8, zIndex: 1 },
  school: { flex: 1, minWidth: 0, color: '#D8E8FF', fontSize: 12, lineHeight: 17 },
  year: { flexShrink: 0, color: '#FFFFFF', fontSize: 12, lineHeight: 17, fontWeight: '700' },
  badge: { position: 'absolute', right: -3, top: -3, minWidth: 19, paddingHorizontal: 3, height: 19, borderRadius: 10, backgroundColor: C.danger, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: C.white, fontSize: 9, fontWeight: '800' },
});
