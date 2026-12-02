import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export type CampusIconName = 'home' | 'children' | 'school' | 'payments' | 'report' | 'profile' | 'menu' | 'close' | 'message' | 'portal' | 'settings' | 'chevron' | 'calendar' | 'attendance' | 'grades' | 'transport' | 'language' | 'logout' | 'search' | 'receipt' | 'shield' | 'back' | 'lock' | 'eye' | 'eyeOff';
const names: Record<CampusIconName, ComponentProps<typeof MaterialCommunityIcons>['name']> = {
  home: 'home-variant-outline', children: 'account-multiple-outline', school: 'school-outline', payments: 'credit-card-outline', report: 'chart-box-outline', profile: 'account-circle-outline', menu: 'menu', close: 'close', message: 'message-text-outline', portal: 'open-in-new', settings: 'cog-outline', chevron: 'chevron-right', calendar: 'calendar-month-outline', attendance: 'calendar-check-outline', grades: 'book-open-page-variant-outline', transport: 'bus', language: 'translate', logout: 'logout', search: 'magnify', receipt: 'receipt-text-outline', shield: 'shield-check-outline', back: 'arrow-left', lock: 'lock-outline', eye: 'eye-outline', eyeOff: 'eye-off-outline',
};
export function CampusIcon({ name, size = 22, color = '#145FCB' }: { name: CampusIconName; size?: number; color?: string }) {
  return <MaterialCommunityIcons name={names[name]} size={size} color={color} />;
}
