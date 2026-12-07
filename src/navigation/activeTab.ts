import type { BottomTab } from '@/components/BottomNavigation';
import type { SchoolPage, Tab } from '@/types';

/** Keeps the visible bottom tab aligned with the screen currently rendered. */
export function getActiveBottomTab(tab: Tab, schoolPage: SchoolPage): BottomTab {
  if (tab === 'school') return schoolPage === 'messages' ? 'messages' : 'school';
  if (tab === 'students') return 'students';
  if (tab === 'profile') return 'profile';
  return 'home';
}
