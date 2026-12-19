import React, { useEffect, useRef } from 'react';
import { Animated, Easing, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { C, getThemeColors, isDarkModeActive, resolveIconColor } from '../theme';
import { responsiveIconSize } from '../theme/tokens';
import { useReducedMotion } from '@/shared/hooks/useMotionPreferences';

export type CampusIconName = 'home' | 'children' | 'school' | 'schoolLife' | 'payments' | 'report' | 'profile' | 'menu' | 'close' | 'message' | 'mail' | 'portal' | 'settings' | 'chevron' | 'calendar' | 'attendance' | 'grades' | 'transport' | 'canteen' | 'care' | 'language' | 'logout' | 'search' | 'receipt' | 'shield' | 'back' | 'next' | 'bell' | 'check' | 'lock' | 'eye' | 'eyeOff' | 'sun' | 'moon' | 'megaphone';
const names: Record<CampusIconName, ComponentProps<typeof MaterialCommunityIcons>['name']> = {
  home: 'home-variant-outline', children: 'account-multiple-outline', school: 'school-outline', schoolLife: 'school', payments: 'credit-card-outline', report: 'chart-box-outline', profile: 'account-circle-outline', menu: 'menu', close: 'close', message: 'message-text-outline', mail: 'email-outline', portal: 'open-in-new', settings: 'cog-outline', chevron: 'chevron-right', calendar: 'calendar-month-outline', attendance: 'calendar-check-outline', grades: 'book-open-page-variant-outline', transport: 'bus', canteen: 'food-fork-drink', care: 'account-child-outline', language: 'translate', logout: 'logout', search: 'magnify', receipt: 'receipt-text-outline', shield: 'shield-check-outline', back: 'arrow-left', next: 'arrow-right', bell: 'bell-outline', check: 'check', lock: 'lock-outline', eye: 'eye-outline', eyeOff: 'eye-off-outline', sun: 'white-balance-sunny', moon: 'moon-waning-crescent', megaphone: 'bullhorn-outline',
};
const filledNames: Partial<Record<CampusIconName, ComponentProps<typeof MaterialCommunityIcons>['name']>> = {
  home: 'home', children: 'account-multiple', school: 'school', schoolLife: 'school', profile: 'account-circle',
};
export function CampusIcon({ name, size = 22, color = getThemeColors(isDarkModeActive()).primary, active = false, menuOpen }: { name: CampusIconName; size?: number; color?: string; active?: boolean; menuOpen?: boolean }) {
  const { width } = useWindowDimensions();
  const iconSize = responsiveIconSize(size, width);
  if (name === 'message') return <MessageSquareIcon size={iconSize} color={resolveIconColor(color)} />;
  if (name === 'children') return <UsersRoundIcon size={iconSize} color={resolveIconColor(color)} />;
  if (name === 'menu' || name === 'close') {
    return <MenuToggleGlyph size={iconSize} color={resolveIconColor(color)} open={menuOpen ?? name === 'close'} />;
  }
  return <MaterialCommunityIcons name={active ? filledNames[name] ?? names[name] : names[name]} size={iconSize} color={resolveIconColor(color)} />;
}

function MessageSquareIcon({ size, color }: { size: number; color: string }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityRole="image">
    <Path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2 1.2-4.5A7.5 7.5 0 1 1 20 11.5Z" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M8 10.5h8M8 14.5h5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>;
}
function UsersRoundIcon({ size, color }: { size: number; color: string }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityRole="image">
    <Circle cx={9} cy={8} r={3.4} stroke={color} strokeWidth={1.8} />
    <Path d="M2.75 20v-1.15A4.85 4.85 0 0 1 7.6 14h2.8a4.85 4.85 0 0 1 4.85 4.85V20" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M15.25 4.95a3.25 3.25 0 0 1 0 6.1M16.15 14.2a4.9 4.9 0 0 1 5.1 4.65V20" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}
function MenuToggleGlyph({ size, color, open }: { size: number; color: string; open: boolean }) {
  const reduceMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) { progress.stopAnimation(); progress.setValue(open ? 1 : 0); return; }
    const animation = Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [open, progress, reduceMotion]);

  const menuOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const closeOpacity = progress;
  const closeScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.78, 1] });

  return <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <Animated.View style={{ position: 'absolute', opacity: menuOpacity }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M4.5 7.5H19.5M10 16.5H19.5" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
      </Svg>
    </Animated.View>
    <Animated.View style={{ position: 'absolute', opacity: closeOpacity, transform: [{ scale: closeScale }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="m7 7 10 10M17 7 7 17" stroke={color} strokeWidth={2.1} strokeLinecap="round" />
      </Svg>
    </Animated.View>
  </View>;
}
