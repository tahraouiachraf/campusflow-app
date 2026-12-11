import AsyncStorage from '@react-native-async-storage/async-storage';
import { isRunningInExpoGo } from 'expo';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState, Appearance, BackHandler, RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { LanguageProvider, Text, t, useLanguage, useSetLanguage } from '@/i18n';
import { CampusIcon } from '@/components/CampusIcon';
import { EmptyState } from '@/components/EmptyState';
import { SchoolProfileState } from '@/components/SchoolProfileState';
import { AppHeader } from '@/components/AppHeader';
import { AppLayout } from '@/components/AppLayout';
import { PageHeader } from '@/components/PageHeader';
import { BottomNavigation } from '@/components/BottomNavigation';
import type { BottomTab } from '@/components/BottomNavigation';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { ApiError } from '@/api';
import type { ApiSchool, ApiStudent } from '@/api';
import { C, setThemeMode, styles } from '@/theme';
import { currentSchoolMonth, errorMessage, monthDates } from '@/utils';
import type { AttendanceItem, GradeItem, LoginResult, MessageItem, Pagination, SchoolPage, StudentFinance, Tab, TimetableItem, TransportItem } from '@/types';
import { SettingsScreen, LoginScreen } from '@/features/auth/screens/AuthenticationScreen';
import { HomeScreen } from '@/features/home/screens';
import { StudentsScreen } from '@/features/students/screens';
import { SchoolScreen } from '@/features/school/screens';
import { FinanceLoadingSkeleton, Panel, ScreenLoadingSkeleton, SkeletonAnimationProvider } from '@/components/Shared';
import { StudentFinanceScreen } from '@/features/finance/screens';
import { ProfileScreen } from '@/features/profile/screens';
import { OnboardingScreen } from '@/features/onboarding/screens/OnboardingScreen';
import { MenuScreen } from '@/features/menu/screens';
import * as SecureStore from 'expo-secure-store';
import { DEFAULT_SERVER_URL, MOBILE_FEATURES } from '@/config/app';
import { STORAGE_KEYS } from '@/config/storageKeys';
import { bottomTabForRoute, routeFromMenuDestination, routeFromSchoolPage, schoolPageFromRoute, ROUTE_PRESENTATION } from '@/navigation/routes';
import type { AppRoute } from '@/navigation/routes';
import { useAppNavigation } from '@/navigation/useAppNavigation';
import { authenticate, endSession, fetchAccessibleSchools, fetchCurrentUser, updatePassword } from '@/features/auth/services/authApi';
import { useResponsive } from '@/shared/hooks/useResponsive';
import { fetchSchoolMessages, fetchTimetable, fetchTransportStudents, fetchUnreadMessages } from '@/features/school/services/schoolApi';
import { fetchStudents } from '@/features/students/services/studentsApi';
import { fetchStudentAttendance, fetchStudentFinance, fetchStudentGrades } from '@/features/finance/services/studentFinanceApi';
import { getInitialStudentSelection, resolveMobileAccountProfile } from '@/shared/utils/accountRoles';
import { loginErrorKey, sessionRestoreErrorKey } from '@/features/auth/authenticationRules';

type StoredSession = { serverUrl: string; token: string };
let notificationsModulePromise: Promise<typeof import('expo-notifications') | null> | null = null;
function getNotificationsModule() {
  if (isRunningInExpoGo()) return Promise.resolve(null);
  if (!notificationsModulePromise) {
    notificationsModulePromise = import('expo-notifications').then(Notifications => {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
      return Notifications;
    });
  }
  return notificationsModulePromise;
}



export default function MobileApp() { return <LanguageProvider><SkeletonAnimationProvider><MobileAppShell /></SkeletonAnimationProvider></LanguageProvider>; }

function MobileAppShell() {
  const language = useLanguage();
  const languageRef = useRef(language);
  languageRef.current = language;
  const setLanguage = useSetLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(Appearance.getColorScheme() === 'dark');
  setThemeMode(darkMode);

  const toggleDarkMode = (enabled: boolean) => {
    setDarkMode(enabled);
    Appearance.setColorScheme(enabled ? 'dark' : 'light');
    void AsyncStorage.setItem(STORAGE_KEYS.darkMode, String(enabled)).catch(() => undefined);
  };
  const responsive = useResponsive();
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [urlDraft, setUrlDraft] = useState(DEFAULT_SERVER_URL);
  const [showSettings, setShowSettings] = useState(false);
  const [startupLoading, setStartupLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<LoginResult['user'] | null>(null);
  const [schools, setSchools] = useState<ApiSchool[]>([]);
  const [schoolId, setSchoolId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [screenError, setScreenError] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [studentsRetryKey, setStudentsRetryKey] = useState(0);
  const [timetableRetryKey, setTimetableRetryKey] = useState(0);
  const [attendanceRetryKey, setAttendanceRetryKey] = useState(0);
  const [financeRetryKey, setFinanceRetryKey] = useState(0);
  const [students, setStudents] = useState<ApiStudent[]>([]);
  const [studentsTotal, setStudentsTotal] = useState(0);
  const [studentsError, setStudentsError] = useState('');
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsDataScope, setStudentsDataScope] = useState('');
  const [studentsResolvedScope, setStudentsResolvedScope] = useState('');
  const [studentsErrorScope, setStudentsErrorScope] = useState('');
  const [studentsRefreshing, setStudentsRefreshing] = useState(false);
  const [studentsMoreLoading, setStudentsMoreLoading] = useState(false);
  const [studentPagination, setStudentPagination] = useState<Pagination | null>(null);
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudentValue, setSelectedStudentValue] = useState<ApiStudent | null>(null);
  const [selectedStudentScope, setSelectedStudentScope] = useState('');
  const [attendanceMonth, setAttendanceMonth] = useState('');
  const [studentFinance, setStudentFinance] = useState<StudentFinance | null>(null);
  const [studentFinanceLoading, setStudentFinanceLoading] = useState(false);
  const [financeError, setFinanceError] = useState('');
  const [schoolDataLoading, setSchoolDataLoading] = useState(false);
  const [timetableError, setTimetableError] = useState('');
  const [timetableLoading, setTimetableLoading] = useState(false);
  const [attendance, setAttendance] = useState<AttendanceItem[]>([]);
  const [grades, setGrades] = useState<GradeItem[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState('');
  const [timetable, setTimetable] = useState<TimetableItem[]>([]);
  const [transportRows, setTransportRows] = useState<TransportItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [homeMessagesLoading, setHomeMessagesLoading] = useState(false);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [messagesMoreLoading, setMessagesMoreLoading] = useState(false);
  const [messagesRefreshing, setMessagesRefreshing] = useState(false);
  const [messagesError, setMessagesError] = useState('');
  const [messagesFilter, setMessagesFilter] = useState<'all' | 'unread'>('all');
  const [messagesFilterLoading, setMessagesFilterLoading] = useState(false);
  const [messagePagination, setMessagePagination] = useState<Pagination | null>(null);
  const studentDataScope = useRef('');
  const schoolDataScope = useRef('');
  const timetableRetryHandled = useRef(0);
  const financeDataScope = useRef('');
  const attendanceDataScope = useRef('');
  const [portalOpen, setPortalOpen] = useState(false);
  const seenUnreadMessages = React.useRef(new Map<string, Set<string>>());
  const pageScrollRef = useRef<ScrollView>(null);
  const loginInFlightRef = useRef(false);
  const sessionGenerationRef = useRef(0);
  const activeSessionTokenRef = useRef<string | null>(token);
  activeSessionTokenRef.current = token;
  const expiredSessionTokensRef = useRef(new Set<string>());

  const school = schools.find(item => item.id === schoolId) ?? null;
  const year = school?.current_year ?? null;
  const profileType = resolveMobileAccountProfile(school?.roles);
  const isStudentAccount = profileType === 'student';
  const isParentAccount = profileType === 'parent';
  const isSupportedProfile = profileType !== 'unsupported';
  const schoolYearAvailable = Boolean(year);
  const appNavigation = useAppNavigation(profileType, Boolean(school?.permissions['services.manage']), MOBILE_FEATURES.grades);
  useEffect(() => {
    if (!menuOpen && !portalOpen) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (menuOpen) setMenuOpen(false);
      else setPortalOpen(false);
      return true;
    });
    return () => subscription.remove();
  }, [menuOpen, portalOpen]);
  const route = appNavigation.route;
  const tab: Tab = route === 'children' || route === 'finance' ? 'students' : route === 'timetable' || route === 'attendance' || route === 'learning' || route === 'transport' || route === 'messages' ? 'school' : route;
  const schoolPage: SchoolPage = schoolPageFromRoute(route) ?? 'home';
  const studentPage: 'list' | 'finance' = route === 'finance' ? 'finance' : 'list';
  const setSchoolPage = useCallback((value: SchoolPage) => { appNavigation.navigate(routeFromSchoolPage(value)); }, [appNavigation.navigate]);
  const studentScope = user && school && year && isSupportedProfile ? `${user.id}:${school.id}:${year.id}:${profileType}` : '';
  const studentScopeRef = useRef(studentScope);
  studentScopeRef.current = studentScope;
  const studentQueryRef = useRef(studentQuery);
  studentQueryRef.current = studentQuery;
  const studentsResolved = studentScope
    ? studentsResolvedScope === studentScope
    : Boolean(token && school && (profileType === 'unsupported' || !year));
  const studentsLoadFailed = Boolean(studentScope && studentsErrorScope === studentScope && studentsError);
  const studentsForScope = studentsDataScope === studentScope ? students : [];
  const studentsTotalForScope = studentsDataScope === studentScope ? studentsTotal : 0;
  const studentsPending = !studentsResolved && !studentsLoadFailed;
  const studentPaginationForScope = studentsDataScope === studentScope ? studentPagination : null;
  const selectedStudent = selectedStudentScope === studentScope ? selectedStudentValue : null;
  const setSelectedStudent = useCallback((student: ApiStudent | null) => {
    if (!student) {
      setSelectedStudentValue(null);
      setSelectedStudentScope('');
      return;
    }
    if (!studentScope || profileType === 'unsupported' || (profileType === 'student' && studentsTotalForScope !== 1) || !studentsForScope.some(item => item.enrollment_id === student.enrollment_id)) return;
    if (selectedStudentValue?.enrollment_id !== student.enrollment_id) {
      pageScrollRef.current?.scrollTo({ y: 0, animated: false });
      appNavigation.recordScroll(0);
    }
    setSelectedStudentValue(student);
    setSelectedStudentScope(studentScope);
  }, [appNavigation.recordScroll, profileType, selectedStudentValue?.enrollment_id, studentScope, studentsForScope, studentsTotalForScope]);
  const clearStudentScopeData = () => {
    studentScopeRef.current = '';
    studentDataScope.current = '';
    schoolDataScope.current = '';
    financeDataScope.current = '';
    attendanceDataScope.current = '';
    setSelectedStudent(null);
    setStudents([]); setStudentPagination(null); setStudentsTotal(0); setStudentsError('');
    setStudentsDataScope(''); setStudentsResolvedScope(''); setStudentsErrorScope('');
    setStudentsLoading(false); setStudentsRefreshing(false); setStudentsMoreLoading(false);
      setStudentQuery(''); appNavigation.reset('home');
    setStudentFinance(null); setStudentFinanceLoading(false); setAttendance([]); setGrades([]); setAttendanceLoading(false); setAttendanceError('');
    setTimetable([]); setTransportRows([]); setMessages([]); setMessagePagination(null); setUnreadMessagesCount(0); setMessagesError(''); setMessagesRefreshing(false); setMessagesMoreLoading(false);
    setSchoolDataLoading(false); setScreenError(''); setMessagesFilterLoading(false);
    seenUnreadMessages.current.clear();
  };
  const activeMenuDestination: BottomTab | null = bottomTabForRoute(route);
  useEffect(() => {
    const frame = requestAnimationFrame(() => pageScrollRef.current?.scrollTo({ y: appNavigation.restoreScrollY, animated: false }));
    return () => cancelAnimationFrame(frame);
  }, [appNavigation.restoreScrollY, route]);
  const headerVisible = Boolean(token && !portalOpen && !showSettings);
  const loginVisible = Boolean(!token && serverUrl && !showSettings && onboardingComplete);
  const safeAreaEdges: ('top' | 'bottom')[] = headerVisible || loginVisible ? (headerVisible && !menuOpen ? [] : ['bottom']) : ['top', 'bottom'];
  const monthKey = useMemo(() => currentSchoolMonth(year), [year?.id, year?.starts_on, year?.ends_on]);
  const activeSchoolDataScope = user && school && year && isSupportedProfile ? `${user.id}:${school.id}:${year.id}:${profileType}` : '';
  const schoolDataReady = Boolean(activeSchoolDataScope && schoolDataScope.current === activeSchoolDataScope);
  const activeStudentDataScope = school && year && selectedStudent ? `${school.id}:${year.id}:${selectedStudent.enrollment_id}` : '';
  const studentFinanceForContext = activeStudentDataScope && financeDataScope.current === activeStudentDataScope ? studentFinance : null;
  const financeErrorForContext = activeStudentDataScope && financeDataScope.current === activeStudentDataScope ? financeError : '';
  const activeAttendanceDataScope = activeStudentDataScope && (attendanceMonth || monthKey) ? `${activeStudentDataScope}:${attendanceMonth || monthKey}` : '';
  const attendanceForContext = activeAttendanceDataScope && attendanceDataScope.current === activeAttendanceDataScope ? attendance : [];
  const gradesForContext = activeStudentDataScope && financeDataScope.current === activeStudentDataScope ? grades : [];

  useEffect(() => { if (monthKey && !attendanceMonth) setAttendanceMonth(monthKey); }, [monthKey, attendanceMonth]);

  useEffect(() => {
    let alive = true;
    const restoreSession = async () => {
      let savedUrl = '';
      try {
        const [url, onboarding, savedDarkMode, savedLanguage] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.serverUrl),
          AsyncStorage.getItem(STORAGE_KEYS.onboardingCompleted),
          AsyncStorage.getItem(STORAGE_KEYS.darkMode),
          AsyncStorage.getItem(STORAGE_KEYS.language),
        ]);
        if (!alive) return;
        let stored: string | null = null;
        let secureStorageAvailable = true;
        try { stored = await SecureStore.getItemAsync(STORAGE_KEYS.session); }
        catch { secureStorageAvailable = false; setLoginError('Le stockage sécurisé est indisponible. Connectez-vous de nouveau sur cet appareil.'); }
        setOnboardingComplete(onboarding === 'true');
        if (savedDarkMode === 'true' || savedDarkMode === 'false') {
          const enabled = savedDarkMode === 'true';
          setDarkMode(enabled);
          setThemeMode(enabled);
          Appearance.setColorScheme(enabled ? 'dark' : 'light');
        }
        if (savedLanguage === 'fr' || savedLanguage === 'en') setLanguage(savedLanguage);
        savedUrl = url?.trim() || DEFAULT_SERVER_URL;
        if (savedUrl.replace(/\/+$/, '') === 'https://schools.matli.ma') savedUrl = DEFAULT_SERVER_URL;
        if (savedUrl !== url?.trim()) await AsyncStorage.setItem(STORAGE_KEYS.serverUrl, savedUrl);
        setServerUrl(savedUrl); setUrlDraft(savedUrl);
        if (stored && secureStorageAvailable) {
          let session: StoredSession | null = null;
          try { session = JSON.parse(stored) as StoredSession; } catch { await SecureStore.deleteItemAsync(STORAGE_KEYS.session); }
          if (session && (!session.serverUrl || !session.token || session.serverUrl !== savedUrl)) {
            await SecureStore.deleteItemAsync(STORAGE_KEYS.session);
            session = null;
          }
          if (session) {
            try {
              const [profile, accessibleSchools] = await Promise.all([
                fetchCurrentUser(savedUrl, session.token),
                fetchAccessibleSchools(savedUrl, session.token),
              ]);
              if (!accessibleSchools.length) throw new Error('Aucun établissement actif n’est associé à ce compte.');
              if (alive) {
                activeSessionTokenRef.current = session.token;
                expiredSessionTokensRef.current.delete(session.token);
                setToken(session.token);
                setUser({ ...profile, schools: accessibleSchools });
                setSchools(accessibleSchools);
                setSchoolId(accessibleSchools[0].id);
                setLoginError('');
              }
            } catch (error) {
              if (error instanceof ApiError && error.status === 401) {
                await SecureStore.deleteItemAsync(STORAGE_KEYS.session);
                if (alive) setLoginError(sessionRestoreErrorKey(401));
              } else if (alive) {
                setLoginError(error instanceof ApiError ? sessionRestoreErrorKey(error.status) : 'Impossible de vérifier votre session. Veuillez vous reconnecter.');
              }
            }
          }
        }
      } catch {
        if (alive) setLoginError('Le stockage sécurisé est indisponible. Connectez-vous de nouveau sur cet appareil.');
      } finally {
        if (alive) setStartupLoading(false);
      }
    };
    void restoreSession();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!token || !school || !isSupportedProfile) { setUnreadMessagesCount(0); return; }
    let alive = true;
    const generation = sessionGenerationRef.current;
    let appIsActive = AppState.currentState === 'active';
    let notificationsAllowed = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const refreshUnread = async () => {
      if (!appIsActive) return;
      try {
        const result = await fetchUnreadMessages(serverUrl, school.id, token);
        if (!alive || generation !== sessionGenerationRef.current) return;
        setUnreadMessagesCount(result.unread_count);
        const known = seenUnreadMessages.current.get(school.id);
        if (known && notificationsAllowed) {
          const newMessages = result.items.filter(message => !known.has(message.id));
          if (newMessages.length) {
            const body = newMessages.length === 1
              ? newMessages[0].subject
              : `${newMessages.length} nouveaux messages sont arrivés dans votre boîte de réception.`;
            const Notifications = await getNotificationsModule();
            if (!Notifications) return;
            await Notifications.scheduleNotificationAsync({
              content: {
                title: school.name,
                body,
                data: { schoolId: school.id, destination: 'messages' },
              },
              trigger: { channelId: 'messages' },
            });
          }
        }
        seenUnreadMessages.current.set(school.id, new Set(result.items.map(message => message.id)));
      } catch (error) {
        if (alive && generation === sessionGenerationRef.current && error instanceof ApiError && error.status === 401) expireSession();
      }
    };

    const initialize = async () => {
      const Notifications = await getNotificationsModule();
      if (Notifications) {
        try {
          await Notifications.setNotificationChannelAsync('messages', {
            name: 'Messages de l’établissement',
            importance: Notifications.AndroidImportance.DEFAULT,
            sound: 'default',
          });
          let permission = await Notifications.getPermissionsAsync();
          if (permission.status !== 'granted') permission = await Notifications.requestPermissionsAsync();
          notificationsAllowed = permission.status === 'granted';
        } catch { notificationsAllowed = false; }
      }
      await refreshUnread();
      timer = setInterval(() => { void refreshUnread(); }, 60_000);
    };

    const appStateSubscription = AppState.addEventListener('change', nextState => {
      appIsActive = nextState === 'active';
      if (appIsActive) void refreshUnread();
    });
    void initialize();
    return () => {
      alive = false;
      if (timer) clearInterval(timer);
      appStateSubscription.remove();
    };
  }, [token, serverUrl, schoolId, isSupportedProfile]);

  useEffect(() => {
    let alive = true;
    let subscription: { remove: () => void } | undefined;
    void getNotificationsModule().then(Notifications => {
      if (!alive || !Notifications || !isSupportedProfile) return;
      subscription = Notifications.addNotificationResponseReceivedListener(response => {
        const data = response.notification.request.content.data;
        const destinationSchoolId = typeof data.schoolId === 'string' ? data.schoolId : '';
        if (destinationSchoolId && schools.some(item => item.id === destinationSchoolId)) setSchoolId(destinationSchoolId);
        setPortalOpen(false);
        appNavigation.navigate('messages', { replace: true });
      });
    }).catch(() => undefined);
    return () => { alive = false; subscription?.remove(); };
  }, [schools, isSupportedProfile]);

  useEffect(() => {
    if (!token || !school) {
      setSchoolDataLoading(false); setTimetableLoading(false); setHomeMessagesLoading(false);
      return;
    }
    if (!year || !isSupportedProfile) {
      schoolDataScope.current = '';
      setTimetable([]); setMessages([]); setMessagePagination(null); setTransportRows([]); setUnreadMessagesCount(0);
      setSchoolDataLoading(false); setScreenError(''); setMessagesError(''); setTimetableError('');
      setTimetableLoading(false); setHomeMessagesLoading(false);
      return;
    }
    let alive = true;
    const generation = sessionGenerationRef.current;
    const scope = `${user?.id}:${school.id}:${year.id}:${profileType}`;
    if (schoolDataScope.current !== scope) {
      schoolDataScope.current = scope;
      setMessagesFilter('all');
      setTimetable([]); setMessages([]); setMessagePagination(null); setTransportRows([]); setAttendance([]); setGrades([]); setStudentFinance(null); setAttendanceError(''); setFinanceError(''); setTimetableError('');
      setMessagesRefreshing(false); setMessagesFilterLoading(false);
      setSelectedStudent(null);
    }
    setSchoolDataLoading(true);
    setScreenError('');
    setMessagesError('');
    setTimetableError('');
    setTimetableLoading(true);
    setHomeMessagesLoading(true);
    const load = async () => {
      try {
      const isCurrent = () => alive && generation === sessionGenerationRef.current;
      const timetableRequest = fetchTimetable(serverUrl, school.id, year.id, token)
        .then(result => { if (isCurrent()) { setTimetable(result.items); setTimetableError(''); } })
        .catch(error => {
          if (!isCurrent()) return;
          if (error instanceof ApiError && error.status === 401) expireSession();
          else { const message = errorMessage(error, language); setScreenError(message); setTimetableError(message); }
        })
        .finally(() => { if (isCurrent()) setTimetableLoading(false); });
      const messagesRequest = fetchSchoolMessages(serverUrl, school.id, token)
        .then(result => { if (isCurrent()) { setMessages(result.items); setMessagePagination(result.pagination); setUnreadMessagesCount(result.unread_count); setMessagesError(''); } })
        .catch(error => {
          if (!isCurrent()) return;
          if (error instanceof ApiError && error.status === 401) expireSession();
          else setMessagesError(errorMessage(error, language));
        })
        .finally(() => { if (isCurrent()) setHomeMessagesLoading(false); });
      if (school.permissions['services.manage'] && monthKey) {
        try {
          const result = await fetchTransportStudents(serverUrl, school.id, year.id, monthKey, token);
          if (alive && generation === sessionGenerationRef.current) setTransportRows(result.items);
        } catch (error) {
          if (alive && generation === sessionGenerationRef.current && error instanceof ApiError && error.status === 401) expireSession();
        }
      } else setTransportRows([]);
      await Promise.all([timetableRequest, messagesRequest]);
      } finally { if (alive && generation === sessionGenerationRef.current) setSchoolDataLoading(false); }
    };
    void load();
    return () => { alive = false; };
  }, [token, serverUrl, user?.id, schoolId, profileType, isSupportedProfile, year?.id, monthKey, retryKey]);

  useEffect(() => {
    if (!token || !school || !year || !isSupportedProfile) {
      studentDataScope.current = '';
      financeDataScope.current = '';
      attendanceDataScope.current = '';
      setStudents([]); setStudentPagination(null); setStudentsTotal(0); setStudentsError('');
      setStudentsDataScope(''); setStudentsResolvedScope(''); setStudentsErrorScope('');
      setStudentsLoading(false); setStudentsRefreshing(false); setStudentsMoreLoading(false);
      setSelectedStudentValue(null); setSelectedStudentScope(''); setStudentQuery('');
      setStudentFinance(null); setStudentFinanceLoading(false); setAttendance([]); setAttendanceError(''); setAttendanceLoading(false); setGrades([]);
      return;
    }
    let alive = true;
    const generation = sessionGenerationRef.current;
    setStudentsMoreLoading(false);
    setStudentsRefreshing(false);
    const scope = studentScope;
    if (!studentQuery.trim() && studentsErrorScope === scope) {
      setStudentsError(''); setStudentsErrorScope(''); setStudentsResolvedScope('');
    }
    if (studentDataScope.current !== scope) {
      studentDataScope.current = scope;
      setStudents([]); setStudentPagination(null); setStudentsTotal(0); setStudentsError('');
      setStudentsDataScope(''); setStudentsResolvedScope(''); setStudentsErrorScope(''); setStudentsRefreshing(false); setStudentsMoreLoading(false); setStudentsLoading(true);
    }
    const timer = setTimeout(async () => {
      setStudentsLoading(true);
      try {
        
        
        const result = await fetchStudents(serverUrl, school.id, year.id, 1, studentQuery, token);
        if (alive && generation === sessionGenerationRef.current) {
          setStudents(result.items); setStudentPagination(result.pagination); setStudentsDataScope(scope);
          setStudentsError(''); setStudentsErrorScope(''); setScreenError('');
          if (!studentQuery.trim()) { setStudentsTotal(result.pagination.total); setStudentsResolvedScope(scope); }
        }
      } catch (error) {
        if (alive && generation === sessionGenerationRef.current) {
          if (error instanceof ApiError && error.status === 401) expireSession();
          else { setStudentsError(errorMessage(error, language)); setScreenError(errorMessage(error, language)); if (!studentQuery.trim()) { setStudentsResolvedScope(scope); setStudentsErrorScope(scope); } }
        }
      } finally { if (alive && generation === sessionGenerationRef.current) setStudentsLoading(false); }
    }, 250);
    return () => { alive = false; clearTimeout(timer); };
  }, [token, serverUrl, schoolId, year?.id, isSupportedProfile, studentScope, studentQuery, retryKey, studentsRetryKey]);

  useEffect(() => {
    if (studentQuery.trim() || !studentsResolved || studentsLoadFailed) return;
    if (!isSupportedProfile || !year) { if (selectedStudent) setSelectedStudent(null); return; }
    if (studentsTotalForScope === 0) { if (selectedStudent) setSelectedStudent(null); return; }
    if (!studentsForScope.length) return;
    if (profileType === 'student') {
      const initial = getInitialStudentSelection(profileType, studentsForScope, studentsTotalForScope);
      if (initial) {
        if (selectedStudent?.enrollment_id !== initial.enrollment_id) setSelectedStudent(initial);
      } else if (selectedStudent) setSelectedStudent(null);
      return;
    }
    if (selectedStudentScope === studentScope && selectedStudentValue) {
      const refreshed = studentsForScope.find(item => item.enrollment_id === selectedStudentValue.enrollment_id);
      if (refreshed) {
        if (refreshed !== selectedStudentValue) { setSelectedStudentValue(refreshed); }
        return;
      }
      if (studentsTotalForScope > studentsForScope.length) return;
    }
    const initial = getInitialStudentSelection(profileType, studentsForScope, studentsTotalForScope);
    if (initial) setSelectedStudent(initial);
  }, [studentQuery, studentsResolved, studentsLoadFailed, isSupportedProfile, year, profileType, studentsTotalForScope, studentsForScope, selectedStudent, selectedStudentScope, selectedStudentValue, studentScope, setSelectedStudent]);

  const loadMoreStudents = async () => {
    if (!token || !school || !year || !studentsResolved || !studentPaginationForScope || studentsMoreLoading || studentPaginationForScope.current_page >= studentPaginationForScope.last_page) return;
    const requestedScope = studentScope;
    const requestedQuery = studentQuery;
    const generation = sessionGenerationRef.current;
    setStudentsMoreLoading(true);
    try {
      
      
      const result = await fetchStudents(serverUrl, school.id, year.id, studentPaginationForScope.current_page + 1, studentQuery, token);
      if (generation !== sessionGenerationRef.current || studentScopeRef.current !== requestedScope || studentQueryRef.current !== requestedQuery) return;
      setStudents(current => [...current, ...result.items.filter(item => !current.some(existing => existing.enrollment_id === item.enrollment_id))]);
      setStudentPagination(result.pagination);
      setStudentsDataScope(studentScope);
      setStudentsError(''); setStudentsErrorScope('');
      setScreenError('');
    } catch (error) {
      if (generation !== sessionGenerationRef.current || studentScopeRef.current !== requestedScope || studentQueryRef.current !== requestedQuery) return;
      if (error instanceof ApiError && error.status === 401) expireSession();
      else { setStudentsError(errorMessage(error, language)); setScreenError(errorMessage(error, language)); }
    } finally { if (generation === sessionGenerationRef.current && studentScopeRef.current === requestedScope && studentQueryRef.current === requestedQuery) setStudentsMoreLoading(false); }
  };

  const refreshStudents = async () => {
    if (!token || !school || !year || studentsRefreshing) return;
    const requestedScope = studentScope;
    const requestedQuery = studentQuery;
    const generation = sessionGenerationRef.current;
    setStudentsRefreshing(true);
    try {
      const result = await fetchStudents(serverUrl, school.id, year.id, 1, studentQuery, token);
      if (generation !== sessionGenerationRef.current || studentScopeRef.current !== requestedScope || studentQueryRef.current !== requestedQuery) return;
      setStudents(result.items);
      setStudentPagination(result.pagination);
      setStudentsDataScope(studentScope);
      setStudentsError('');
      if (!studentQuery.trim()) { setStudentsTotal(result.pagination.total); setStudentsResolvedScope(studentScope); }
      setScreenError('');
    } catch (error) {
      if (generation !== sessionGenerationRef.current || studentScopeRef.current !== requestedScope || studentQueryRef.current !== requestedQuery) return;
      if (error instanceof ApiError && error.status === 401) expireSession();
      else { setStudentsError(errorMessage(error, language)); setScreenError(errorMessage(error, language)); if (!studentQuery.trim()) { setStudentsResolvedScope(studentScope); setStudentsErrorScope(studentScope); } }
    } finally { if (generation === sessionGenerationRef.current && studentScopeRef.current === requestedScope && studentQueryRef.current === requestedQuery) setStudentsRefreshing(false); }
  };

  const loadMoreMessages = async () => {
    if (!token || !school || !messagePagination || messagesMoreLoading || messagePagination.current_page >= messagePagination.last_page) return;
    const generation = sessionGenerationRef.current;
    setMessagesMoreLoading(true);
    try {
      const result = await fetchSchoolMessages(serverUrl, school.id, token, messagePagination.current_page + 1, messagesFilter === 'unread');
      if (generation !== sessionGenerationRef.current) return;
      setMessages(current => [...current, ...result.items.filter(item => !current.some(existing => existing.id === item.id))]);
      setMessagePagination(result.pagination);
    } catch (error) {
      if (generation !== sessionGenerationRef.current) return;
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setMessagesError(errorMessage(error, language));
    } finally { if (generation === sessionGenerationRef.current) setMessagesMoreLoading(false); }
  };

  const refreshMessages = async () => {
    if (!token || !school || messagesRefreshing) return;
    const generation = sessionGenerationRef.current;
    const requestedScope = `${user?.id}:${school.id}:${year?.id}:${profileType}`;
    const isCurrent = () => generation === sessionGenerationRef.current && schoolDataScope.current === requestedScope;
    setMessagesRefreshing(true);
    setMessagesError('');
    try {
      const result = await fetchSchoolMessages(serverUrl, school.id, token, 1, messagesFilter === 'unread');
      if (!isCurrent()) return;
      setMessages(result.items);
      setMessagePagination(result.pagination);
      setUnreadMessagesCount(result.unread_count);
    } catch (error) {
      if (!isCurrent()) return;
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setMessagesError(errorMessage(error, language));
    } finally { if (isCurrent()) setMessagesRefreshing(false); }
  };

  const changeMessagesFilter = async (filter: 'all' | 'unread') => {
    if (!token || !school || filter === messagesFilter || messagesFilterLoading) return;
    const generation = sessionGenerationRef.current;
    setMessagesFilter(filter);
    setMessages([]);
    setMessagePagination(null);
    setMessagesError('');
    setMessagesFilterLoading(true);
    try {
      const result = await fetchSchoolMessages(serverUrl, school.id, token, 1, filter === 'unread');
      if (generation !== sessionGenerationRef.current) return;
      setMessages(result.items);
      setMessagePagination(result.pagination);
      setUnreadMessagesCount(result.unread_count);
    } catch (error) {
      if (generation !== sessionGenerationRef.current) return;
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setMessagesError(errorMessage(error, language));
    } finally { if (generation === sessionGenerationRef.current) setMessagesFilterLoading(false); }
  };

  useEffect(() => {
    if (!token || !school || !year || !selectedStudent) {
      financeDataScope.current = '';
      attendanceDataScope.current = '';
      setStudentFinance(null); setAttendance([]); setGrades([]); setStudentFinanceLoading(false); setAttendanceLoading(false); return;
    }
    let alive = true;
    const generation = sessionGenerationRef.current;
    const scope = `${school.id}:${year.id}:${selectedStudent.enrollment_id}`;
    if (financeDataScope.current !== scope) {
      financeDataScope.current = scope;
      setStudentFinance(null); setAttendance([]); setGrades([]);
      setFinanceError('');
      setScreenError('');
    }
    if (attendanceDataScope.current !== `${scope}:${attendanceMonth || monthKey}`) {
      attendanceDataScope.current = `${scope}:${attendanceMonth || monthKey}`;
      setAttendance([]); setAttendanceError('');
    }
    setFinanceError('');
    setStudentFinanceLoading(true);
    const load = async () => {
      const results = await Promise.allSettled([
        fetchStudentFinance(serverUrl, school.id, selectedStudent.enrollment_id, year.id, token),
        MOBILE_FEATURES.grades
          ? fetchStudentGrades(serverUrl, school.id, selectedStudent.enrollment_id, year.id, token)
          : Promise.resolve({ grades: [] as GradeItem[] }),
      ]);
      if (!alive || generation !== sessionGenerationRef.current) return;
      if (results[0].status === 'fulfilled') { setStudentFinance(results[0].value); setFinanceError(''); }
      if (results[1].status === 'fulfilled') setGrades(results[1].value.grades);
      const failed = results.find(result => result.status === 'rejected');
      if (failed?.status === 'rejected') {
        if (failed.reason instanceof ApiError && failed.reason.status === 401) expireSession();
        else setScreenError(errorMessage(failed.reason, language));
      }
      if (results[0].status === 'rejected' && !(results[0].reason instanceof ApiError && results[0].reason.status === 401)) setFinanceError(errorMessage(results[0].reason, language));
      if (alive && generation === sessionGenerationRef.current) setStudentFinanceLoading(false);
    };
    void load();
    return () => { alive = false; };
  }, [token, serverUrl, schoolId, year?.id, selectedStudent?.enrollment_id, monthKey, retryKey, financeRetryKey]);

  useEffect(() => {
    if (!token || !school || !year || !selectedStudent || !(attendanceMonth || monthKey)) {
      setAttendance([]); setAttendanceLoading(false); setAttendanceError(''); return;
    }
    let alive = true;
    const generation = sessionGenerationRef.current;
    const fromMonth = attendanceMonth || monthKey;
    const scope = `${school.id}:${year.id}:${selectedStudent.enrollment_id}:${fromMonth}`;
    if (attendanceDataScope.current !== scope) { attendanceDataScope.current = scope; setAttendance([]); setAttendanceError(''); }
    const { from, to } = monthDates(fromMonth, year);
    setAttendanceError('');
    setAttendanceLoading(true);
    const load = async () => {
      try {
        const result = await fetchStudentAttendance(serverUrl, school.id, selectedStudent.enrollment_id, year.id, from, to, token);
        if (alive && generation === sessionGenerationRef.current) { setAttendance(result.items); setAttendanceError(''); }
      } catch (error) {
        if (!alive || generation !== sessionGenerationRef.current) return;
        if (error instanceof ApiError && error.status === 401) expireSession();
        else setAttendanceError(errorMessage(error, language));
      } finally { if (alive && generation === sessionGenerationRef.current) setAttendanceLoading(false); }
    };
    void load();
    return () => { alive = false; };
  }, [token, serverUrl, schoolId, year?.id, selectedStudent?.enrollment_id, monthKey, attendanceMonth, retryKey, attendanceRetryKey]);

  useEffect(() => {
    if (timetableRetryKey === 0 || timetableRetryHandled.current === timetableRetryKey) return;
    timetableRetryHandled.current = timetableRetryKey;
    if (!token || !school || !year || !isSupportedProfile) return;
    let alive = true;
    const generation = sessionGenerationRef.current;
    setTimetableLoading(true);
    setTimetableError('');
    void fetchTimetable(serverUrl, school.id, year.id, token)
      .then(result => { if (alive && generation === sessionGenerationRef.current) setTimetable(result.items); })
      .catch(error => {
        if (!alive || generation !== sessionGenerationRef.current) return;
        if (error instanceof ApiError && error.status === 401) expireSession();
        else setTimetableError(errorMessage(error, languageRef.current));
      })
      .finally(() => { if (alive && generation === sessionGenerationRef.current) setTimetableLoading(false); });
    return () => { alive = false; };
  }, [timetableRetryKey, token, schoolId, year?.id, isSupportedProfile, serverUrl]);

  const expireSession = () => {
    const expiredToken = token;
    if (!expiredToken || activeSessionTokenRef.current !== expiredToken || expiredSessionTokensRef.current.has(expiredToken)) return;
    expiredSessionTokensRef.current.add(expiredToken);
    sessionGenerationRef.current += 1;
    activeSessionTokenRef.current = null;
    void SecureStore.deleteItemAsync(STORAGE_KEYS.session).catch(() => undefined);
    clearStudentScopeData();
    setToken(null); setUser(null); setSchools([]); setSchoolId(''); setMenuOpen(false); setPortalOpen(false);
    setPassword(''); setCurrentPassword(''); setNewPassword(''); setPasswordConfirmation('');
    setLoginError('Votre session a expiré. Veuillez vous reconnecter.');
  };

  const saveServerUrl = async () => {
    const value = urlDraft.trim().replace(/\/$/, '');
    let parsed: URL;
    try { parsed = new URL(value); }
    catch { setLoginError('Saisissez l’adresse complète de votre école.'); return; }
    if ((parsed.protocol !== 'https:' && !(__DEV__ && parsed.protocol === 'http:')) || !parsed.hostname || parsed.username || parsed.password) {
      setLoginError('Adresse invalide. En production, utilisez une adresse HTTPS sans identifiant intégré.'); return;
    }
    try {
      const tokenToRevoke = token;
      const serverUrlToRevoke = serverUrl;
      sessionGenerationRef.current += 1;
      activeSessionTokenRef.current = null;
      setToken(null); setUser(null); setSchools([]); setSchoolId(''); setPassword('');
      clearStudentScopeData();
      if (tokenToRevoke && serverUrlToRevoke) void endSession(serverUrlToRevoke, tokenToRevoke).catch(() => undefined);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.session);
      await AsyncStorage.setItem(STORAGE_KEYS.serverUrl, value);
      clearStudentScopeData();
      setServerUrl(value); setToken(null); setUser(null); setSchools([]); setSchoolId('');
      setLoginError(''); setShowSettings(false); setPortalOpen(false);
    } catch { setLoginError('Impossible d’enregistrer cette adresse sur l’appareil.'); }
  };

  const login = async () => {
    if (loginInFlightRef.current) return;
    loginInFlightRef.current = true;
    const attemptGeneration = ++sessionGenerationRef.current;
    if (!serverUrl) { setShowSettings(true); loginInFlightRef.current = false; return; }
    try {
      if (new URL(serverUrl).protocol !== 'https:' && !__DEV__) {
        setLoginError('Une connexion HTTPS est requise pour protéger votre compte.');
        loginInFlightRef.current = false;
        return;
      }
    } catch {
      setLoginError('Adresse invalide. Saisissez l’adresse complète de votre école.');
      loginInFlightRef.current = false;
      return;
    }
    setLoginBusy(true); setLoginError('');
    let issuedToken: string | null = null;
    let persistingSession = false;
    try {
      const result = await authenticate(serverUrl, username.trim().toLowerCase(), password);
      issuedToken = result.token;
      if (attemptGeneration !== sessionGenerationRef.current) {
        void endSession(serverUrl, result.token).catch(() => undefined);
        issuedToken = null;
        return;
      }
      const [profile, accessibleSchools] = await Promise.all([
        fetchCurrentUser(serverUrl, result.token),
        fetchAccessibleSchools(serverUrl, result.token),
      ]);
      if (attemptGeneration !== sessionGenerationRef.current) {
        void endSession(serverUrl, result.token).catch(() => undefined);
        issuedToken = null;
        return;
      }
      if (!accessibleSchools.length) throw new Error('Aucun établissement actif n’est associé à ce compte.');
      persistingSession = true;
      await SecureStore.setItemAsync(STORAGE_KEYS.session, JSON.stringify({ serverUrl, token: result.token } satisfies StoredSession));
      persistingSession = false;
      issuedToken = null;
      activeSessionTokenRef.current = result.token;
      expiredSessionTokensRef.current.delete(result.token);
      setToken(result.token); setUser({ ...profile, schools: accessibleSchools }); setSchools(accessibleSchools); setSchoolId(accessibleSchools[0].id);
      setPassword(''); appNavigation.reset('home'); setLoginError('');
    } catch (error) {
      if (issuedToken) {
        void endSession(serverUrl, issuedToken).catch(() => undefined);
      }
      // Keep a translation key in state so an error already shown updates if
      // the user changes the app language while remaining on the login screen.
      if (persistingSession) {
        setLoginError('Le stockage sécurisé est indisponible. Connectez-vous de nouveau sur cet appareil.');
      } else if (error instanceof ApiError) {
        setLoginError(loginErrorKey(error.status, error.message));
      } else {
        const message = errorMessage(error, language);
        setLoginError(message === 'Aucun établissement actif n’est associé à ce compte.' ? message : 'Impossible de se connecter pour le moment. Réessayez.');
      }
    }
    finally { loginInFlightRef.current = false; setLoginBusy(false); }
  };

  const logout = async () => {
    const tokenToRevoke = token;
    const serverUrlToRevoke = serverUrl;
    sessionGenerationRef.current += 1;
    activeSessionTokenRef.current = null;
    setToken(null); setUser(null); setSchools([]); setSchoolId('');
    setPassword(''); setCurrentPassword(''); setNewPassword(''); setPasswordConfirmation('');
    setMenuOpen(false); setPortalOpen(false); setLoginError('');
    clearStudentScopeData();
    appNavigation.reset('home'); setShowSettings(false);
    await SecureStore.deleteItemAsync(STORAGE_KEYS.session).catch(() => undefined);
    if (tokenToRevoke && serverUrlToRevoke) void endSession(serverUrlToRevoke, tokenToRevoke).catch(() => undefined);
  };

  const changePassword = async () => {
    if (!serverUrl || !token || passwordBusy) return;
    const generation = sessionGenerationRef.current;
    setPasswordError(''); setPasswordSuccess('');
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordError('Le nouveau mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.'); return;
    }
    if (newPassword !== passwordConfirmation) { setPasswordError('La confirmation ne correspond pas au nouveau mot de passe.'); return; }
    setPasswordBusy(true);
    try {
      await updatePassword(serverUrl, token, currentPassword, newPassword, passwordConfirmation);
      if (generation !== sessionGenerationRef.current) return;
      setCurrentPassword(''); setNewPassword(''); setPasswordConfirmation('');
      setPasswordSuccess('Votre mot de passe a été modifié. Les autres appareils devront se reconnecter.');
    } catch (error) { if (generation === sessionGenerationRef.current) setPasswordError(errorMessage(error, language)); }
    finally { if (generation === sessionGenerationRef.current) setPasswordBusy(false); }
  };

  const forgetAddress = async () => { await logout(); await AsyncStorage.removeItem(STORAGE_KEYS.serverUrl); setServerUrl(''); setUrlDraft(''); setShowSettings(true); };

  if (startupLoading) return <SafeAreaProvider><SafeAreaView style={styles.loading} edges={['top', 'bottom']}><StatusBar style="dark" /><ScreenLoadingSkeleton /></SafeAreaView></SafeAreaProvider>;

  const completeOnboarding = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.onboardingCompleted, 'true').catch(() => undefined);
    setOnboardingComplete(true);
  };
  if (!onboardingComplete) return <SafeAreaProvider><SafeAreaView style={styles.root} edges={['bottom']}><StatusBar style={darkMode ? 'light' : 'dark'} translucent backgroundColor="transparent" /><OnboardingScreen onDone={() => { void completeOnboarding(); }} /></SafeAreaView></SafeAreaProvider>;

  const openPayments = () => {
    setMenuOpen(false);
    if (!isSupportedProfile) { appNavigation.navigate('profile', { replace: true }); return; }
    setStudentQuery('');
    appNavigation.navigate('finance');
  };

  const openStudents = () => {
    setMenuOpen(false);
    if (!isParentAccount) { appNavigation.navigate('home', { replace: true }); return; }
    appNavigation.navigate('children');
    setStudentQuery('');
  };

  const navigateFromMenu = (destination: 'home' | 'students' | 'school' | 'finance' | 'messages' | 'profile') => {
    setMenuOpen(false);
    setPortalOpen(false);
    if (destination === 'students') {
      if (isParentAccount) { setStudentQuery(''); appNavigation.navigate('children', { replace: true }); }
      return;
    }
    if (destination === 'finance') { if (isSupportedProfile) openPayments(); return; }
    appNavigation.navigate(routeFromMenuDestination(destination), { replace: true });
  };

  const studentsListView = <StudentsScreen rows={studentsForScope} query={studentQuery} setQuery={setStudentQuery} loading={studentsLoading || studentsPending} moreLoading={studentsMoreLoading} canLoadMore={Boolean(studentPaginationForScope && studentPaginationForScope.current_page < studentPaginationForScope.last_page)} loadMore={loadMoreStudents} total={studentsTotalForScope} select={student => { setSelectedStudent(student); setStudentQuery(''); appNavigation.navigate('finance'); }} hasError={Boolean(studentsLoadFailed || (studentsError && studentsDataScope === studentScope))} errorText={studentsError} retry={() => setRetryKey(value => value + 1)} schoolYearAvailable={schoolYearAvailable} />;

  return <SafeAreaProvider><SafeAreaView style={styles.root} edges={safeAreaEdges}>
    <StatusBar style={darkMode || headerVisible ? 'light' : 'dark'} translucent={headerVisible || loginVisible} backgroundColor={headerVisible || loginVisible ? 'transparent' : undefined} />
    {token && menuOpen && !portalOpen && !showSettings ? <MenuScreen name={user?.name || ''} schoolName={school?.name || ''} avatarUrl={user?.avatar_url} unreadCount={unreadMessagesCount} darkMode={darkMode} isStudentAccount={isStudentAccount} showFamilyNavigation={isParentAccount} isSupportedProfile={isSupportedProfile} onToggleDarkMode={toggleDarkMode} language={language} changeLanguage={setLanguage} close={() => setMenuOpen(false)} navigate={navigateFromMenu} logout={() => { void logout(); }} /> : <AppLayout
      header={token ? <AppHeader userName={user?.name ?? ''} avatarUrl={user?.avatar_url} onProfile={() => appNavigation.navigate('profile')} schoolName={school?.name || ''} yearName={year?.name || ''} unreadMessages={unreadMessagesCount} showActions={!showSettings} showMessages={isSupportedProfile} onMenu={() => setMenuOpen(true)} onMessages={() => navigateFromMenu('messages')} /> : null}
      navigation={token && !portalOpen && !showSettings && isSupportedProfile ? <BottomNavigation activeTab={activeMenuDestination} onTabPress={navigateFromMenu} unreadMessages={unreadMessagesCount} darkMode={darkMode} showStudentsTab={isParentAccount} /> : null}
    >

    {showSettings || !serverUrl ? <SettingsScreen draft={urlDraft} setDraft={setUrlDraft} error={loginError} save={saveServerUrl} forget={serverUrl ? forgetAddress : undefined} back={serverUrl ? () => setShowSettings(false) : undefined} />
      : !token ? <LoginScreen username={username} setUsername={setUsername} password={password} setPassword={setPassword} error={loginError} busy={loginBusy} login={login} />
        : portalOpen ? <View style={styles.portalWrap}><TouchableOpacity style={styles.portalBack} onPress={() => setPortalOpen(false)}><Text style={styles.portalBackText}>‹  Retour à l’application</Text></TouchableOpacity><WebView key={serverUrl} source={{ uri: serverUrl }} startInLoadingState renderLoading={() => <View style={{ flex: 1 }}><ScreenLoadingSkeleton /></View>} /> </View>
          : <>
            {ROUTE_PRESENTATION[route].showPageHeader ? <PageHeader route={route} darkMode={darkMode} onBack={route === 'children' ? undefined : () => { if (appNavigation.canGoBack) appNavigation.back(); else appNavigation.navigate('home', { replace: true }); }} /> : null}
                        {schools.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.schoolPicker}>{schools.map(item => <TouchableOpacity key={item.id} style={[styles.schoolChip, item.id === schoolId && styles.schoolChipActive]} onPress={() => { setSchoolId(item.id); setSelectedStudent(null); setStudentQuery(''); }}><Text style={[styles.schoolChipText, item.id === schoolId && styles.schoolChipTextActive]}>{item.name}</Text></TouchableOpacity>)}</ScrollView> : null}
            {screenError && route !== 'home' && !(route === 'children' && !students.length && studentsError) ? <View style={[styles.errorBanner, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}><Text style={[styles.error, { flex: 1, minWidth: 0, marginTop: 0 }]}>{screenError}</Text><TouchableOpacity accessibilityRole="button" onPress={() => setRetryKey(value => value + 1)} style={styles.secondaryButton}><Text style={styles.secondaryText}>{t(language, 'Réessayer')}</Text></TouchableOpacity><TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} onPress={() => setScreenError('')}><Text style={styles.error}>×</Text></TouchableOpacity></View> : null}
            {!year ? <View style={[styles.content, { flex: 1, paddingHorizontal: responsive.pageGutter }]}><Panel title="Année scolaire indisponible"><Text style={styles.muted}>Aucune année scolaire n’est configurée pour cet établissement.</Text></Panel></View> : <ScrollView ref={pageScrollRef} key={route} onScroll={event => appNavigation.recordScroll(event.nativeEvent.contentOffset.y)} scrollEventThrottle={16} style={{ flex: 1 }} contentContainerStyle={[styles.content, { paddingHorizontal: responsive.pageGutter, paddingBottom: responsive.sectionGap + 40 }]} keyboardShouldPersistTaps="handled" refreshControl={route === 'children' ? <RefreshControl refreshing={studentsRefreshing} onRefresh={refreshStudents} tintColor={darkMode ? '#60A5FA' : C.blue} colors={[darkMode ? '#60A5FA' : C.blue]} /> : undefined}>
              {route === 'home' && (isSupportedProfile ? <HomeScreen isStudentAccount={isStudentAccount} profileType={profileType} timetable={schoolDataReady ? timetable : []} loading={!schoolDataReady || timetableLoading} hasError={Boolean(timetableError)} retryTimetable={() => setTimetableRetryKey(value => value + 1)} unreadMessages={unreadMessagesCount} userName={user?.name} attendance={attendanceForContext} attendanceLoading={attendanceLoading} attendanceError={attendanceError} attendancePeriod={attendanceMonth || monthKey} retryAttendance={() => setAttendanceRetryKey(value => value + 1)} finance={studentFinanceForContext} financeLoading={studentFinanceLoading} financeError={financeErrorForContext} retryFinance={() => setFinanceRetryKey(value => value + 1)} messages={schoolDataReady ? messages : []} messagesLoading={!schoolDataReady || homeMessagesLoading} messagesError={messagesError} retryMessages={refreshMessages} canViewTransport={Boolean(school?.permissions['services.manage'])} selectedStudent={selectedStudent} students={studentsForScope} studentTotal={studentsTotalForScope} studentsLoading={studentsLoading || studentsPending} studentError={studentsLoadFailed} studentErrorText={studentsError} retryStudents={() => setStudentsRetryKey(value => value + 1)} studentsResolved={studentsResolved} yearName={year?.name ?? ''} schoolYearAvailable={schoolYearAvailable} schoolName={school?.name ?? ''} avatarUrl={user?.avatar_url} darkMode={darkMode} onStudentSelect={setSelectedStudent} openStudents={openStudents} openProfile={() => appNavigation.navigate('profile')} openPayments={openPayments} openMessages={() => appNavigation.navigate('messages')} openSchoolPage={page => appNavigation.navigate(routeFromSchoolPage(page))} /> : <EmptyState icon="shield" title="Profil non pris en charge" description="Ce type de compte ne dispose pas d’un espace mobile famille ou élève." />)}
              {route === 'finance' ? selectedStudent
                ? <StudentFinanceScreen student={selectedStudent} finance={studentFinance} loading={studentFinanceLoading} hasError={Boolean(screenError)} students={studentsForScope} studentTotal={studentsTotalForScope} yearName={year?.name ?? ''} onStudentSelect={setSelectedStudent} />
                : studentsLoadFailed ? <SchoolProfileState kind="error" darkMode={darkMode} errorMessage={studentsError} onRetry={() => setRetryKey(value => value + 1)} /> : studentsPending ? <FinanceLoadingSkeleton /> : isStudentAccount ? <SchoolProfileState kind={studentsTotalForScope > 1 ? 'student-ambiguous' : 'student-empty'} darkMode={darkMode} /> : studentsListView : null}
              {route === 'children' ? studentsListView : null}
              {schoolPageFromRoute(route) && <SchoolScreen page={schoolPage} loading={schoolPage === 'timetable' || schoolPage === 'home' || schoolPage === 'transport' ? !schoolDataReady || schoolDataLoading : schoolPage === 'messages' ? !schoolDataReady || schoolDataLoading || messagesFilterLoading : schoolPage === 'attendance' ? attendanceLoading : studentFinanceLoading} hasError={schoolPage === 'attendance' ? Boolean(attendanceError) : Boolean(screenError)} errorMessage={schoolPage === 'attendance' ? attendanceError : screenError} onRetry={() => setRetryKey(value => value + 1)} setPage={setSchoolPage} openStudents={openStudents} students={studentsForScope} studentTotal={studentsTotalForScope} studentsLoading={studentsLoading || studentsPending} studentsError={studentsLoadFailed} studentsResolved={studentsResolved} canLoadMoreStudents={Boolean(studentPaginationForScope && studentPaginationForScope.current_page < studentPaginationForScope.last_page)} studentsMoreLoading={studentsMoreLoading} loadMoreStudents={loadMoreStudents} onStudentSelect={setSelectedStudent} timetable={schoolDataReady ? timetable : []} messages={schoolDataReady ? messages : []} unreadMessagesCount={unreadMessagesCount} messageCanLoadMore={Boolean(messagePagination && messagePagination.current_page < messagePagination.last_page)} messagesMoreLoading={messagesMoreLoading} loadMoreMessages={loadMoreMessages} attendance={attendanceForContext} grades={gradesForContext} transport={schoolDataReady ? transportRows : []} selectedStudent={selectedStudent} canViewTransport={Boolean(school?.permissions['services.manage'])} month={attendanceMonth || monthKey} onMonthChange={setAttendanceMonth} yearName={year?.name ?? ''} yearStartsOn={year?.starts_on ?? ''} yearEndsOn={year?.ends_on ?? ''} schoolName={school?.name ?? ''} darkMode={darkMode} isStudentAccount={isStudentAccount} profileType={profileType} schoolYearAvailable={schoolYearAvailable} studentErrorMessage={studentsError} studentAvatarUrl={user?.avatar_url} messagesError={messagesError} messagesRefreshing={messagesRefreshing} refreshMessages={refreshMessages} retryMessages={refreshMessages} messagesFilter={messagesFilter} changeMessagesFilter={changeMessagesFilter} />}
                            {tab === 'profile' && user && <ProfileScreen user={user} schoolName={school?.name ?? ''} darkMode={darkMode} currentPassword={currentPassword} setCurrentPassword={setCurrentPassword} newPassword={newPassword} setNewPassword={setNewPassword} confirmation={passwordConfirmation} setConfirmation={setPasswordConfirmation} busy={passwordBusy} error={passwordError} success={passwordSuccess} savePassword={changePassword} logout={logout} />}
            </ScrollView>}
          </>}
    </AppLayout>}
  </SafeAreaView></SafeAreaProvider>;
}
