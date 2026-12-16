import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, t, useLanguage } from '../i18n';
import { CampusIcon } from './CampusIcon';
import { AnimatedHeaderBackground } from './AnimatedHeaderBackground';
import { C, getHeaderPalette, getMenuAccountPalette, isDarkModeActive } from '../theme';
import { responsiveFontSize } from '@/theme/tokens';
import { useResponsive } from '@/shared/hooks/useResponsive';
import { useReducedMotion } from '@/shared/hooks/useMotionPreferences';
import { formatBadgeCount } from '@/shared/utils/formatBadgeCount';

type Props = {
  schoolName: string;
  yearName: string;
  unreadMessages: number;
  showActions: boolean;
  showMessages?: boolean;
  darkMode: boolean;
  userName?: string;
  avatarUrl?: string | null;
  onProfile?: () => void;
  onMenu: () => void;
  onMessages: () => void;
};

/** Compact brand header retained for the menu panel; the authenticated app shell uses AppHeader. */
export function BrandHeader({ action, darkMode = isDarkModeActive(), schoolName, yearName }: { action?: React.ReactNode; darkMode: boolean; schoolName?: string; yearName?: string }) {
  const language = useLanguage();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const palette = getMenuAccountPalette(darkMode);
  const headerPalette = getHeaderPalette(darkMode);
  return <LinearGradient colors={[...palette.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.8 }} style={[s.brandRoot, (schoolName || yearName) && s.brandRootWithMeta, { minHeight: (responsive.compact ? 92 : 98) + insets.top, paddingHorizontal: responsive.pageGutter, paddingTop: insets.top + (responsive.compact ? 8 : 10), paddingBottom: responsive.compact ? 8 : 10, gap: (schoolName || yearName) ? (responsive.compact ? 6 : 9) : 0 }]}>
    <View pointerEvents="none" style={[s.waveBack, { backgroundColor: palette.decoration }]} />
    <View pointerEvents="none" style={[s.waveFront, { backgroundColor: headerPalette.waveFront }]} />
    <View style={[s.row, { gap: responsive.compact ? 8 : 11 }]}>
      <View style={[s.logoBadge, responsive.compact && s.logoBadgeCompact]}><Image source={require('../../assets/campusflow-icon.png')} style={responsive.compact ? s.logoCompact : s.logo} resizeMode="contain" accessibilityLabel="CampusFlow" /></View>
      <View style={s.brand}>
        <Text style={[s.title, { color: headerPalette.text }]}>CampusFlow</Text>
        <Text style={[s.subtitle, { color: headerPalette.muted }]}>{t(language, 'ESPACE FAMILLE')}</Text>
      </View>
      {action}
    </View>
    {schoolName || yearName ? <View style={s.meta}>
      <CampusIcon name="school" size={16} color={headerPalette.accent} />
      {schoolName ? <Text numberOfLines={1} style={[s.school, { color: headerPalette.text }]}>{schoolName}</Text> : null}
      {yearName ? <Text numberOfLines={1} style={[s.year, { color: headerPalette.text }]}>{yearName}</Text> : null}
    </View> : null}
  </LinearGradient>;
}

/** Menu overlay header: shares the global green brand treatment and exposes only its close action. */
export function MenuOverlayHeader({ onClose, darkMode = isDarkModeActive() }: { onClose: () => void; darkMode?: boolean }) {
  const language = useLanguage();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const palette = getHeaderPalette(darkMode);


  return <View style={[s.menuOverlayRoot, { paddingTop: insets.top + (responsive.compact ? 7 : 9), paddingHorizontal: responsive.pageGutter }]}>
    <LinearGradient pointerEvents="none" colors={[...palette.gradient]} start={{ x: 0, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
    <AnimatedHeaderBackground darkMode={darkMode} variant="header" visible animated intensity={0.65} />
    <View style={s.menuOverlayActions}>
      <Text style={[s.menuOverlayTitle, { color: palette.text, fontSize: responsiveFontSize(26, responsive.width) }]}>{t(language, 'Menu')}</Text>
      <MenuToggleButton open onPress={onClose} compact={responsive.compact} darkMode={darkMode} iconColor={palette.icon} />
    </View>
  </View>;
}

export function AppHeader({ schoolName, yearName, unreadMessages, showActions, showMessages = true, darkMode, userName = '', avatarUrl, onProfile, onMenu, onMessages }: Props) {
  const language = useLanguage();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();

  const palette = getHeaderPalette(darkMode);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const badgeScale = useRef(new Animated.Value(0)).current;
  const avatarSize = responsive.compact ? 42 : responsive.tablet ? 48 : 46;

  useEffect(() => setAvatarFailed(false), [avatarUrl]);
  useEffect(() => {
    badgeScale.stopAnimation();
    if (unreadMessages > 0) {
      if (reduceMotion) { badgeScale.setValue(1); return; }
      badgeScale.setValue(0.65);
      Animated.spring(badgeScale, { toValue: 1, speed: 28, bounciness: 3, useNativeDriver: true, isInteraction: false }).start();
    } else badgeScale.setValue(0);
  }, [unreadMessages, badgeScale, reduceMotion]);

  return <View style={[
    s.appRoot,
    { paddingTop: insets.top + (responsive.compact ? 6 : 8), paddingBottom: responsive.compact ? 15 : 17, paddingHorizontal: responsive.pageGutter },
  ]}>
    <LinearGradient pointerEvents="none" colors={[...palette.gradient]} start={{ x: 0, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
    <AnimatedHeaderBackground darkMode={darkMode} variant="header" visible animated intensity={0.8} />
    <View style={[s.appTopRow, { gap: responsive.compact ? 8 : 10 }]}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Ouvrir mon profil')} onPress={onProfile} activeOpacity={0.78} style={[s.avatar, { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2, borderColor: palette.avatarBorder, backgroundColor: palette.avatarSurface }]}>
        {avatarUrl && !avatarFailed ? <Image source={{ uri: avatarUrl }} onError={() => setAvatarFailed(true)} style={{ width: '100%', height: '100%', borderRadius: avatarSize / 2 }} resizeMode="cover" /> : <CampusIcon name="profile" size={23} color={palette.icon} />}
      </TouchableOpacity>
      <View style={s.userCopy}>
        <Text numberOfLines={1} ellipsizeMode="tail" style={[s.userName, { color: palette.text, fontSize: responsiveFontSize(19, responsive.width) }]}>{userName || t(language, 'Mon profil')}</Text>
        <Text numberOfLines={1} style={[s.welcome, { color: palette.muted }]}>{t(language, 'Bienvenue')}</Text>
      </View>
      {showActions ? <View style={[s.actions, { gap: responsive.compact ? 8 : 10 }]}>
        {showMessages ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={unreadMessages > 0 ? `${t(language, 'Messages')}. ${t(language, 'Non lus')}: ${unreadMessages}` : t(language, 'Messages')} onPress={onMessages} activeOpacity={0.82} style={[s.action, { backgroundColor: palette.actionBackground, borderColor: palette.actionBorder }]}>
          <CampusIcon name="bell" size={22} color={palette.icon} />
          {unreadMessages > 0 ? <Animated.View style={[s.badge, { backgroundColor: palette.badgeBackground, borderColor: palette.badgeBorder, transform: [{ scale: badgeScale }] }]}><Text style={[s.badgeText, { color: palette.badgeForeground }]}>{formatBadgeCount(unreadMessages)}</Text></Animated.View> : null}
        </TouchableOpacity> : null}
        <MenuToggleButton open={false} onPress={onMenu} compact={responsive.compact} darkMode={darkMode} iconColor={palette.icon} />
      </View> : null}
    </View>
    {schoolName || yearName ? <View style={[s.metadata, { backgroundColor: palette.metadataBackground, borderColor: palette.metadataBorder }]}>
      {schoolName ? <View style={s.schoolMeta}>
        <CampusIcon name="school" size={17} color={palette.accent} />
        <Text numberOfLines={1} ellipsizeMode="tail" style={[s.schoolText, { color: palette.text }]}>{schoolName}</Text>
      </View> : null}
      {schoolName && yearName ? <View style={[s.metaDivider, { backgroundColor: palette.metadataBorder }]} /> : null}
      {yearName ? <View style={s.yearMeta}><CampusIcon name="calendar" size={16} color={palette.accent} /><Text numberOfLines={1} style={[s.yearText, { color: palette.text }]}>{yearName}</Text></View> : null}
    </View> : null}
  </View>;
}

export function MenuToggleButton({ open, onPress, compact = false, darkMode = isDarkModeActive(), iconColor = C.white }: { open: boolean; onPress: () => void; compact?: boolean; darkMode: boolean; iconColor?: string }) {
  const language = useLanguage();
  const scale = useRef(new Animated.Value(1)).current;
  const reduceMotion = useReducedMotion();

  const palette = getHeaderPalette(darkMode);
  const animateScale = (toValue: number) => { if (reduceMotion) return; Animated.spring(scale, { toValue, speed: 30, bounciness: 2, useNativeDriver: true, isInteraction: false }).start(); };
  return <Animated.View style={{ transform: [{ scale }] }}>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, open ? 'Fermer le menu' : 'Ouvrir le menu')} accessibilityState={{ expanded: open }} onPress={onPress} onPressIn={() => animateScale(0.94)} onPressOut={() => animateScale(1)} activeOpacity={1} style={[s.action, { backgroundColor: palette.actionBackground, borderColor: palette.actionBorder }, compact && s.actionCompact]}>
      <CampusIcon name={open ? 'close' : 'menu'} menuOpen={open} size={23} color={iconColor} />
    </TouchableOpacity>
  </Animated.View>;
}

const s = StyleSheet.create({
  appRoot: { width: '100%', minHeight: 126, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 17, gap: 12, overflow: 'hidden' },
  menuOverlayRoot: { width: '100%', minHeight: 70, paddingBottom: 10, justifyContent: 'flex-end', overflow: 'hidden' },
  menuOverlayActions: { width: '100%', minHeight: 45, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 1 },
  menuOverlayTitle: { fontWeight: '800', letterSpacing: -0.35 },
  appTopRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, zIndex: 1 },
  avatar: { width: 46, height: 46, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  userCopy: { flex: 1, minWidth: 0, justifyContent: 'center', gap: 2 },
  userName: { fontWeight: '700', letterSpacing: -0.4 },
  welcome: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  action: { width: 45, height: 45, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  actionCompact: { width: 44, height: 44, borderRadius: 14 },
  badge: { position: 'absolute', right: -4, top: -4, minWidth: 19, height: 19, paddingHorizontal: 4, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 8, lineHeight: 10, fontWeight: '900' },
  metadata: { minHeight: 46, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 17, paddingHorizontal: 12, paddingVertical: 8, gap: 10, zIndex: 1 },
  schoolMeta: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8 },
  schoolText: { flex: 1, minWidth: 0, fontSize: 12, lineHeight: 16, fontWeight: '600' },
  metaDivider: { width: 1, height: 24 },
  yearMeta: { maxWidth: '44%', flexDirection: 'row', alignItems: 'center', gap: 6 },
  yearText: { flexShrink: 1, fontSize: 11, lineHeight: 15, fontWeight: '700' },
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
  subtitle: { fontSize: 11, lineHeight: 16, letterSpacing: 1.2, fontWeight: '700' },
  meta: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: '#FFFFFF25', paddingTop: 8, zIndex: 1 },
  school: { flex: 1, minWidth: 0, fontSize: 12, lineHeight: 17 },
  year: { flexShrink: 0, fontSize: 12, lineHeight: 17, fontWeight: '700' },
});
