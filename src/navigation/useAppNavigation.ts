import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler } from 'react-native';
import type { AppRoute, NavigationEntry } from './routes';
import { isRouteAllowed } from './routes';
import type { MobileAccountProfile } from '@/shared/utils/accountRoles';

type Options = { replace?: boolean; currentScrollY?: number };

/** Single source of truth for app destinations, guarded navigation and back history. */
export function useAppNavigation(profile: MobileAccountProfile, canViewTransport: boolean, canViewGrades: boolean, canViewHomework = false) {
  const [route, setRoute] = useState<AppRoute>('home');
  const [history, setHistory] = useState<NavigationEntry[]>([]);
  const scrollYRef = useRef(0);
  const [restoreScrollY, setRestoreScrollY] = useState(0);
  const routeRef = useRef(route);
  routeRef.current = route;
  const historyRef = useRef(history);
  historyRef.current = history;

  const navigate = useCallback((destination: AppRoute, options: Options = {}) => {
    if (!isRouteAllowed(destination, profile, canViewTransport, canViewGrades, canViewHomework)) return false;
    const current = routeRef.current;
    if (current === destination) return true;
    if (options.replace) {
      historyRef.current = [];
      setHistory([]);
    } else {
      historyRef.current = [...historyRef.current, { route: current, scrollY: Math.max(0, options.currentScrollY ?? scrollYRef.current) }];
      setHistory(historyRef.current);
    }
    scrollYRef.current = 0;
    setRestoreScrollY(0);
    routeRef.current = destination;
    setRoute(destination);
    return true;
  }, [canViewGrades, canViewHomework, canViewTransport, profile]);

  const back = useCallback(() => {
    const entries = historyRef.current;
    const allowedPrevious = [...entries].reverse().find(entry => isRouteAllowed(entry.route, profile, canViewTransport, canViewGrades, canViewHomework));
    if (!allowedPrevious) return false;
    const previousIndex = entries.lastIndexOf(allowedPrevious);
    historyRef.current = entries.slice(0, previousIndex);
    setHistory(historyRef.current);
    routeRef.current = allowedPrevious.route;
    scrollYRef.current = allowedPrevious.scrollY;
    setRestoreScrollY(allowedPrevious.scrollY);
    setRoute(allowedPrevious.route);
    return true;
  }, [canViewGrades, canViewHomework, canViewTransport, profile]);

  const reset = useCallback((destination: AppRoute = 'home') => {
    const safeDestination = isRouteAllowed(destination, profile, canViewTransport, canViewGrades, canViewHomework) ? destination : 'home';
    historyRef.current = [];
    setHistory([]);
    routeRef.current = safeDestination;
    scrollYRef.current = 0;
    setRestoreScrollY(0);
    setRoute(safeDestination);
  }, [canViewGrades, canViewHomework, canViewTransport, profile]);

  useEffect(() => {
    if (isRouteAllowed(route, profile, canViewTransport, canViewGrades, canViewHomework)) return;
    reset('home');
  }, [canViewGrades, canViewHomework, canViewTransport, profile, reset, route]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', back);
    return () => subscription.remove();
  }, [back]);

  const recordScroll = useCallback((value: number) => { scrollYRef.current = Math.max(0, value); }, []);

  return { route, navigate, back, reset, recordScroll, restoreScrollY, canGoBack: history.length > 0, history };
}
