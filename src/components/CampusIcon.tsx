import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export type CampusIconName = 'home' | 'children' | 'school' | 'payments' | 'report' | 'profile' | 'menu' | 'close' | 'message' | 'portal' | 'settings' | 'chevron' | 'calendar' | 'attendance' | 'grades' | 'transport' | 'language' | 'logout' | 'search' | 'receipt' | 'shield' | 'back' | 'next' | 'bell' | 'check' | 'lock' | 'eye' | 'eyeOff' | 'sun' | 'moon';
const names: Record<CampusIconName, ComponentProps<typeof MaterialCommunityIcons>['name']> = {
  home: 'home-variant-outline', children: 'account-multiple-outline', school: 'school-outline', payments: 'credit-card-outline', report: 'chart-box-outline', profile: 'account-circle-outline', menu: 'menu', close: 'close', message: 'message-text-outline', portal: 'open-in-new', settings: 'cog-outline', chevron: 'chevron-right', calendar: 'calendar-month-outline', attendance: 'calendar-check-outline', grades: 'book-open-page-variant-outline', transport: 'bus', language: 'translate', logout: 'logout', search: 'magnify', receipt: 'receipt-text-outline', shield: 'shield-check-outline', back: 'arrow-left', next: 'arrow-right', bell: 'bell-outline', check: 'check', lock: 'lock-outline', eye: 'eye-outline', eyeOff: 'eye-off-outline', sun: 'white-balance-sunny', moon: 'moon-waning-crescent',
};
const filledNames: Partial<Record<CampusIconName, ComponentProps<typeof MaterialCommunityIcons>['name']>> = {
  home: 'home', children: 'account-multiple', school: 'school', message: 'message-text', profile: 'account-circle',
};
export function CampusIcon({ name, size = 22, color = '#0753C8', active = false }: { name: CampusIconName; size?: number; color?: string; active?: boolean }) {
  return <MaterialCommunityIcons name={active ? filledNames[name] ?? names[name] : names[name]} size={size} color={color} />;
}
