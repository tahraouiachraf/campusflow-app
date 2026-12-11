import type { BottomTab } from './routes';
import type { SchoolPage, Tab } from '@/types';
import { bottomTabForRoute } from './routes';

/** Keeps the visible bottom tab aligned with the screen currently rendered. */
export function getActiveBottomTab(tab: Tab, schoolPage: SchoolPage): BottomTab | null {
  if (tab === 'school') return bottomTabForRoute(schoolPage === 'home' ? 'school' : schoolPage);
  if (tab === 'students') return bottomTabForRoute('children');
  if (tab === 'finance') return bottomTabForRoute('finance');
  if (tab === 'profile') return bottomTabForRoute('profile');
  return bottomTabForRoute('home');
}
