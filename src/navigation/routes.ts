import type { CampusIconName } from '@/components/CampusIcon';
import type { MobileAccountProfile } from '@/shared/utils/accountRoles';
import type { SchoolPage } from '@/types';

export type BottomTab = 'home' | 'students' | 'school' | 'messages' | 'profile';

export type AppRoute =
  | 'home' | 'children' | 'finance' | 'school' | 'timetable' | 'attendance' | 'learning'
  | 'homework' | 'homeworkDetail' | 'transport' | 'messages' | 'announcements' | 'announcementDetail' | 'profile';

export type MenuDestination = BottomTab | 'finance' | 'announcements';

export const BOTTOM_NAVIGATION_ITEMS: readonly { key: BottomTab; label: string; icon: CampusIconName }[] = [
  { key: 'home', label: 'Accueil', icon: 'home' },
  { key: 'students', label: 'Enfants', icon: 'children' },
  { key: 'school', label: 'Vie scolaire', icon: 'schoolLife' },
  { key: 'messages', label: 'Messages', icon: 'message' },
  { key: 'profile', label: 'Profil', icon: 'profile' },
];

export const MENU_NAVIGATION_ITEMS: readonly { key: MenuDestination; label: string; icon: CampusIconName; colorKey: 'home' | 'students' | 'school' | 'finance' | 'messages' | 'profile' }[] = [
  { key: 'home', label: 'Accueil', icon: 'home', colorKey: 'home' },
  { key: 'students', label: 'Mes enfants', icon: 'children', colorKey: 'students' },
  { key: 'school', label: 'Vie scolaire', icon: 'schoolLife', colorKey: 'school' },
  { key: 'finance', label: 'Paiements', icon: 'payments', colorKey: 'finance' },
  { key: 'messages', label: 'Messages', icon: 'message', colorKey: 'messages' },
  { key: 'announcements', label: 'Actualités', icon: 'megaphone', colorKey: 'school' },
  { key: 'profile', label: 'Mon profil', icon: 'profile', colorKey: 'profile' },
];

export const ROUTE_PRESENTATION: Record<AppRoute, {
  title: string; subtitle?: string; icon?: CampusIconName; showPageHeader: boolean; bottomTab: BottomTab | null;
}> = {
  home: { title: 'Accueil', showPageHeader: false, bottomTab: 'home' },
  children: { title: 'Mes enfants', subtitle: 'Consultez les dossiers scolaires de vos enfants', icon: 'children', showPageHeader: true, bottomTab: 'students' },
  finance: { title: 'Dossier financier', icon: 'payments', showPageHeader: true, bottomTab: null },
  school: { title: 'Vie scolaire', showPageHeader: false, bottomTab: 'school' },
  timetable: { title: 'Emploi du temps', icon: 'calendar', showPageHeader: true, bottomTab: 'school' },
  attendance: { title: 'Présences et retards', icon: 'attendance', showPageHeader: true, bottomTab: 'school' },
  learning: { title: 'Notes et résultats', icon: 'grades', showPageHeader: true, bottomTab: 'school' },
  homework: { title: 'Exercices et devoirs', icon: 'grades', showPageHeader: true, bottomTab: 'school' },
  homeworkDetail: { title: 'Détail du devoir', icon: 'grades', showPageHeader: true, bottomTab: 'school' },
  transport: { title: 'Transport scolaire', icon: 'transport', showPageHeader: true, bottomTab: 'school' },
  messages: { title: 'Messages', subtitle: 'Restez en contact avec votre établissement', icon: 'message', showPageHeader: true, bottomTab: 'messages' },
  announcements: { title: 'Actualités', subtitle: 'Les informations de votre établissement', icon: 'megaphone', showPageHeader: true, bottomTab: null },
  announcementDetail: { title: 'Actualité', icon: 'megaphone', showPageHeader: true, bottomTab: null },
  profile: { title: 'Mon profil', showPageHeader: true, bottomTab: 'profile' },
};

export const ROOT_ROUTE_BY_TAB: Record<BottomTab, AppRoute> = {
  home: 'home', students: 'children', school: 'school', messages: 'messages', profile: 'profile',
};

export function routeFromMenuDestination(destination: MenuDestination): AppRoute {
  if (destination === 'finance') return 'finance';
  if (destination === 'announcements') return 'announcements';
  return ROOT_ROUTE_BY_TAB[destination];
}

export function routeFromSchoolPage(page: SchoolPage): AppRoute {
  return page === 'home' ? 'school' : page;
}

export function schoolPageFromRoute(route: AppRoute): SchoolPage | null {
  if (route === 'school') return 'home';
  if (route === 'timetable' || route === 'attendance' || route === 'learning' || route === 'homework' || route === 'homeworkDetail' || route === 'transport' || route === 'messages') return route;
  return null;
}

export function isRouteAllowed(route: AppRoute, profile: MobileAccountProfile, canViewTransport: boolean, canViewGrades: boolean, canViewHomework = false): boolean {
  if (profile === 'unsupported') return route === 'home' || route === 'profile';
  if (route === 'children') return profile === 'parent';
  if (route === 'announcements' || route === 'announcementDetail') return profile === 'parent' || profile === 'student';
  if (route === 'transport') return canViewTransport;
  if (route === 'learning') return canViewGrades;
  if (route === 'homework' || route === 'homeworkDetail') return canViewHomework && (profile === 'parent' || profile === 'student');
  return true;
}

export type NavigationEntry = { route: AppRoute; scrollY: number };
export function bottomTabForRoute(route: AppRoute): BottomTab | null { return ROUTE_PRESENTATION[route].bottomTab; }
