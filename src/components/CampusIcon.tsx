import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { C, resolveIconColor } from '../theme';

export type CampusIconName = 'home' | 'children' | 'school' | 'payments' | 'report' | 'profile' | 'menu' | 'close' | 'message' | 'portal' | 'settings' | 'chevron' | 'calendar' | 'attendance' | 'grades' | 'transport' | 'language' | 'logout' | 'search' | 'receipt' | 'shield' | 'back' | 'next' | 'bell' | 'check' | 'lock' | 'eye' | 'eyeOff' | 'sun' | 'moon';
const names: Record<CampusIconName, ComponentProps<typeof MaterialCommunityIcons>['name']> = {
  home: 'home-variant-outline', children: 'account-multiple-outline', school: 'school-outline', payments: 'credit-card-outline', report: 'chart-box-outline', profile: 'account-circle-outline', menu: 'menu', close: 'close', message: 'message-text-outline', portal: 'open-in-new', settings: 'cog-outline', chevron: 'chevron-right', calendar: 'calendar-month-outline', attendance: 'calendar-check-outline', grades: 'book-open-page-variant-outline', transport: 'bus', language: 'translate', logout: 'logout', search: 'magnify', receipt: 'receipt-text-outline', shield: 'shield-check-outline', back: 'arrow-left', next: 'arrow-right', bell: 'bell-outline', check: 'check', lock: 'lock-outline', eye: 'eye-outline', eyeOff: 'eye-off-outline', sun: 'white-balance-sunny', moon: 'moon-waning-crescent',
};
const filledNames: Partial<Record<CampusIconName, ComponentProps<typeof MaterialCommunityIcons>['name']>> = {
  home: 'home', children: 'account-multiple', school: 'school', message: 'message-text', profile: 'account-circle',
};
export function CampusIcon({ name, size = 22, color = C.blue, active = false, menuOpen }: { name: CampusIconName; size?: number; color?: string; active?: boolean; menuOpen?: boolean }) {
  if (name === 'menu' || name === 'close') {
    return <MenuToggleGlyph size={size} color={resolveIconColor(color)} open={menuOpen ?? name === 'close'} />;
  }
  return <MaterialCommunityIcons name={active ? filledNames[name] ?? names[name] : names[name]} size={size} color={resolveIconColor(color)} />;
}

function MenuToggleGlyph({ size, color, open }: { size: number; color: string; open: boolean }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [open, progress]);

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
