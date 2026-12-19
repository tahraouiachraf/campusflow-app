import AsyncStorage from '@react-native-async-storage/async-storage';
import { isRunningInExpoGo } from 'expo';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Appearance, BackHandler, RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { LanguageProvider, Text, t, useLanguage, useSetLanguage } from '@/i18n';
import { EmptyState } from '@/components/EmptyState';
import { AppLoadingState } from '@/components/FeedbackStates';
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
import type { AttendanceItem, GradeItem, LoginResult, MessageItem, Pagination, SchoolPage, StudentFinance, TimetableItem, TransportItem } from '@/types';
import { SettingsScreen, LoginScreen } from '@/features/auth/screens/AuthenticationScreen';
import { HomeScreen } from '@/features/home/screens';
import { StudentsScreen } from '@/features/students/screens';
import { SchoolScreen } from '@/features/school/screens';
import { FinanceLoadingSkeleton, Panel, ScreenLoadingSkeleton, SkeletonAnimationProvider } from '@/components/Shared';
import { StudentFinanceScreen } from '@/features/finance/screens';
import { ProfileScreen } from '@/features/profile/screens';
import { OnboardingScreen } from '@/features/onboarding/screens/OnboardingScreen';
import { MenuScreen } from '@/features/menu/screens';
import { AnnouncementScreen } from '@/features/announcements/AnnouncementScreens';
import * as SecureStore from 'expo-secure-store';
import { DEFAULT_SERVER_URL, MOBILE_FEATURES } from '@/config/app';
import { STORAGE_KEYS } from '@/config/storageKeys';
import { bottomTabForRoute, routeFromMenuDestination, routeFromSchoolPage, schoolPageFromRoute, ROUTE_PRESENTATION } from '@/navigation/routes';
import { useAppNavigation } from '@/navigation/useAppNavigation';
import { authenticate, endSession, fetchAccessibleSchools, fetchCurrentUser, updatePassword } from '@/features/auth/services/authApi';
import { useResponsive } from '@/shared/hooks/useResponsive';
import { fetchSchoolMessages, fetchTimetable, fetchTransportStudents, fetchUnreadMessages } from '@/features/school/services/schoolApi';
import { normalizeUnreadCount } from '@/features/school/components/messages/messages.utils';
import { fetchStudents } from '@/features/students/services/studentsApi';
import { fetchStudentAttendance, fetchStudentFinance, fetchStudentGrades } from '@/features/finance/services/studentFinanceApi';
import { getInitialStudentSelection, resolveMobileAccountProfile } from '@/shared/utils/accountRoles';
import { loginErrorKey, sessionRestoreErrorKey } from '@/features/auth/authenticationRules';
import { isAllowedServerUrl } from '@/features/auth/serverUrlRules';
import { fetchHomeworkSummary } from '@/features/homework/homeworkApi';
import type { HomeworkSummary } from '@/features/homework/homework.types';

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
  const hasExplicitThemePreference = useRef(false);
  setThemeMode(darkMode);

  const toggleDarkMode = (enabled: boolean) => {
    hasExplicitThemePreference.current = true;
    setDarkMode(enabled);
    Appearance.setColorScheme(enabled ? 'dark' : 'light');
    void AsyncStorage.setItem(STORAGE_KEYS.darkMode, String(enabled)).catch(() => undefined);
  };

  const selectAppearanceMode = (mode: 'light' | 'dark' | 'system') => {
    if (mode === 'system') {
      hasExplicitThemePreference.current = false;
      Appearance.setColorScheme(null);
      const followsSystem = Appearance.getColorScheme() === 'dark';
      setDarkMode(followsSystem);
      setThemeMode(followsSystem);
      void AsyncStorage.removeItem(STORAGE_KEYS.darkMode).catch(() => undefined);
      return;
    }
    toggleDarkMode(mode === 'dark');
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
  const [transportRetryKey, setTransportRetryKey] = useState(0);
  const [transportLoading, setTransportLoading] = useState(false);
  const [transportError, setTransportError] = useState('');
  const [transportErrorScope, setTransportErrorScope] = useState('');
  const [transportRowsScope, setTransportRowsScope] = useState('');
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
  const [timetableDataScope, setTimetableDataScope] = useState('');
  const [timetableErrorScope, setTimetableErrorScope] = useState('');
  const [timetableLoading, setTimetableLoading] = useState(false);
  const [attendance, setAttendance] = useState<AttendanceItem[]>([]);
  const [grades, setGrades] = useState<GradeItem[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState('');
  const [attendanceErrorScope, setAttendanceErrorScope] = useState('');
  const [attendanceRowsScope, setAttendanceRowsScope] = useState('');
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
  const [homeworkDetailId, setHomeworkDetailId] = useState<string | null>(null);
  const [announcementId, setAnnouncementId] = useState<string | null>(null);
  const [homeworkSummaryState, setHomeworkSummaryState] = useState<{ scope: string; data: HomeworkSummary | null; loading: boolean; error: string }>({ scope: '', data: null, loading: false, error: '' });
  const [homeworkSummaryRetryKey, setHomeworkSummaryRetryKey] = useState(0);
  const seenUnreadMessages = React.useRef(new Map<string, Set<string>>());
  const unreadRefreshInFlight = React.useRef(new Set<string>());
  const pushPermissionRequested = React.useRef(new Set<string>());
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
  const appNavigation = useAppNavigation(profileType, Boolean(school?.permissions['services.manage']), MOBILE_FEATURES.grades, MOBILE_FEATURES.homework);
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
  const schoolPage: SchoolPage = schoolPageFromRoute(route) ?? 'home';
  const homeworkListVisibleBehindDetail = route === 'homeworkDetail' && appNavigation.history.at(-1)?.route === 'homework';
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
  const openHomeworkDetail = useCallback((id: string) => { setHomeworkDetailId(id); appNavigation.navigate('homeworkDetail'); }, [appNavigation.navigate]);
  const selectHomeworkStudent = useCallback((student: ApiStudent) => { setSelectedStudent(student); setHomeworkDetailId(null); if (appNavigation.route === 'homeworkDetail') appNavigation.navigate('homework', { replace: true }); }, [appNavigation.navigate, appNavigation.route, setSelectedStudent]);
  const homeworkUnauthorized = useCallback(() => expireSession(), [token]);
  const clearStudentScopeData = () => {
    studentScopeRef.current = '';
    studentDataScope.current = '';
    schoolDataScope.current = '';
    financeDataScope.current = '';
    attendanceDataScope.current = '';
    setSelectedStudent(null);
    setHomeworkSummaryState({ scope: '', data: null, loading: false, error: '' });
    setStudents([]); setStudentPagination(null); setStudentsTotal(0); setStudentsError('');
    setStudentsDataScope(''); setStudentsResolvedScope(''); setStudentsErrorScope('');
    setStudentsLoading(false); setStudentsRefreshing(false); setStudentsMoreLoading(false);
      setStudentQuery(''); setHomeworkDetailId(null); appNavigation.reset('home');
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
  const activeStudentDataScope = user && school && year && selectedStudent ? [user.id, school.id, year.id, selectedStudent.enrollment_id].join(':') : '';
  const homeworkSummaryScopeRef = useRef(activeStudentDataScope);
  homeworkSummaryScopeRef.current = activeStudentDataScope;
  const homeworkSummaryForContext = MOBILE_FEATURES.homework && activeStudentDataScope && homeworkSummaryState.scope === activeStudentDataScope ? homeworkSummaryState.data : null;
  const homeworkSummaryLoadingForContext = Boolean(MOBILE_FEATURES.homework && activeStudentDataScope && ['home', 'homework', 'homeworkDetail'].includes(route) && (homeworkSummaryState.scope !== activeStudentDataScope || homeworkSummaryState.loading));
  const homeworkSummaryErrorForContext = activeStudentDataScope && homeworkSummaryState.scope === activeStudentDataScope ? homeworkSummaryState.error : '';
  const studentFinanceForContext = activeStudentDataScope && financeDataScope.current === activeStudentDataScope ? studentFinance : null;
  const financeErrorForContext = activeStudentDataScope && financeDataScope.current === activeStudentDataScope ? financeError : '';
  const activeAttendanceDataScope = activeStudentDataScope && (attendanceMonth || monthKey) ? `${activeStudentDataScope}:${attendanceMonth || monthKey}` : '';
  const attendanceForContext = activeAttendanceDataScope && attendanceRowsScope === activeAttendanceDataScope ? attendance : [];
  const attendanceReadyForContext = Boolean(activeAttendanceDataScope && attendanceRowsScope === activeAttendanceDataScope);
  const attendanceLoadingForContext = Boolean(activeAttendanceDataScope && (!attendanceReadyForContext || attendanceLoading));
  const attendanceErrorForContext = attendanceErrorScope === activeAttendanceDataScope ? attendanceError : '';
  const timetableReadyForContext = Boolean(activeSchoolDataScope && timetableDataScope === activeSchoolDataScope);
  const timetableForContext = timetableReadyForContext ? timetable : [];
  const timetableLoadingForContext = !schoolDataReady || timetableLoading;
  const timetableErrorForContext = timetableErrorScope === activeSchoolDataScope ? timetableError : '';
  const activeTransportDataScope = token && schoolId && year?.id && school?.permissions['services.manage'] && monthKey ? `${user?.id}:${schoolId}:${year.id}:${monthKey}` : '';
  const transportReadyForContext = Boolean(activeTransportDataScope && transportRowsScope === activeTransportDataScope);
  const transportForContext = transportReadyForContext ? transportRows : [];
  const transportLoadingForContext = Boolean(activeTransportDataScope && (!transportReadyForContext || transportLoading));
  const transportErrorForContext = transportErrorScope === activeTransportDataScope ? transportError : '';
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
          hasExplicitThemePreference.current = true;
          const enabled = savedDarkMode === 'true';
          setDarkMode(enabled);
          setThemeMode(enabled);
          Appearance.setColorScheme(enabled ? 'dark' : 'light');
        } else {
          hasExplicitThemePreference.current = false;
          Appearance.setColorScheme(null);
          setDarkMode(Appearance.getColorScheme() === 'dark');
        }
        if (savedLanguage === 'fr' || savedLanguage === 'en' || savedLanguage === 'ar') setLanguage(savedLanguage);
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
            if (!isAllowedServerUrl(savedUrl, __DEV__)) {
              await SecureStore.deleteItemAsync(STORAGE_KEYS.session);
              if (alive) setLoginError('Une adresse HTTPS est nécessaire pour vérifier votre session.');
            } else {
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
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      if (hasExplicitThemePreference.current) return;
      const enabled = colorScheme === 'dark';
      setDarkMode(enabled);
      setThemeMode(enabled);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!token || !school || !isSupportedProfile) { setUnreadMessagesCount(0); return; }
    let alive = true;
    const generation = sessionGenerationRef.current;
    const controller = new AbortController();
    const permissionUserKey = user?.id ?? 'unknown-user';
    const notificationScope = permissionUserKey + ':' + school.id;
    let appIsActive = AppState.currentState === 'active';
    let notificationsAllowed = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const refreshUnread = async () => {
      if (!appIsActive || unreadRefreshInFlight.current.has(notificationScope)) return;
      unreadRefreshInFlight.current.add(notificationScope);
      try {
        const result = await fetchUnreadMessages(serverUrl, school.id, token, controller.signal);
        if (!alive || generation !== sessionGenerationRef.current) return;
        setUnreadMessagesCount(normalizeUnreadCount(result.unread_count));
        const known = seenUnreadMessages.current.get(notificationScope);
        if (known && notificationsAllowed) {
          const newMessages = result.items.filter(message => !known.has(message.id));
          if (newMessages.length) {
            const Notifications = await getNotificationsModule();
            if (!alive || generation !== sessionGenerationRef.current || !Notifications) return;
            const body = t(languageRef.current, newMessages.length === 1 ? 'Vous avez reçu un nouveau message.' : 'Vous avez reçu plusieurs nouveaux messages.');
            await Notifications.scheduleNotificationAsync({
              content: { title: school.name, body, data: { schoolId: school.id, destination: 'messages' } },
              trigger: { channelId: 'messages' },
            });
          }
        }
        if (alive && generation === sessionGenerationRef.current) seenUnreadMessages.current.set(notificationScope, new Set(result.items.map(message => message.id)));
      } catch (error) {
        if (alive && generation === sessionGenerationRef.current && error instanceof ApiError && error.status === 401) expireSession();
      } finally { unreadRefreshInFlight.current.delete(notificationScope); }
    };

    const initialize = async () => {
      const Notifications = await getNotificationsModule();
      if (Notifications && alive && generation === sessionGenerationRef.current) {
        try {
          await Notifications.setNotificationChannelAsync('messages', {
            name: t(languageRef.current, 'Messages de l’établissement'),
            importance: Notifications.AndroidImportance.DEFAULT,
            sound: 'default',
          });
          let permission = await Notifications.getPermissionsAsync();
          const permissionStorageKey = '@campusflow/push-permission-requested/v1/' + permissionUserKey;
          const alreadyAsked = pushPermissionRequested.current.has(permissionUserKey) || await AsyncStorage.getItem(permissionStorageKey).then(value => value === 'true').catch(() => false);
          if (permission.status !== 'granted' && permission.canAskAgain && !alreadyAsked) {
            pushPermissionRequested.current.add(permissionUserKey);
            await AsyncStorage.setItem(permissionStorageKey, 'true').catch(() => undefined);
            permission = await Notifications.requestPermissionsAsync();
          }
          notificationsAllowed = permission.status === 'granted';
        } catch { notificationsAllowed = false; }
      }
      if (!alive || generation !== sessionGenerationRef.current) return;
      await refreshUnread();
      if (alive && generation === sessionGenerationRef.current) timer = setInterval(() => { void refreshUnread(); }, 60_000);
    };

    const appStateSubscription = AppState.addEventListener('change', nextState => {
      appIsActive = nextState === 'active';
      if (appIsActive) void refreshUnread();
    });
    void initialize();
    return () => {
      alive = false;
      controller.abort();
      if (timer) clearInterval(timer);
      appStateSubscription.remove();
    };
  }, [token, serverUrl, user?.id, schoolId, isSupportedProfile]);

  useEffect(() => {
    let alive = true;
    let subscription: { remove: () => void } | undefined;
    void getNotificationsModule().then(Notifications => {
      if (!alive || !Notifications || !token || !isSupportedProfile) return;
      subscription = Notifications.addNotificationResponseReceivedListener(response => {
        if (!token || !isSupportedProfile) return;
        const data = response.notification.request.content.data;
        if (data.destination !== 'messages' || typeof data.schoolId !== 'string') return;
        const targetSchool = schools.find(item => item.id === data.schoolId);
        if (!targetSchool) return;
        setPortalOpen(false);
        if (targetSchool.id !== schoolId) setSchoolId(targetSchool.id);
        appNavigation.navigate('messages', { replace: true });
      });
    }).catch(() => undefined);
    return () => { alive = false; subscription?.remove(); };
  }, [schools, isSupportedProfile, token, schoolId, appNavigation.navigate]);
  useEffect(() => {
    if (!token || !school) {
      setSchoolDataLoading(false); setTimetableLoading(false); setHomeMessagesLoading(false);
      return;
    }
    if (!year || !isSupportedProfile) {
      schoolDataScope.current = '';
      setTimetable([]); setTimetableDataScope(''); setTimetableError(''); setTimetableErrorScope(''); setMessages([]); setMessagePagination(null); setTransportRows([]); setTransportRowsScope(''); setTransportErrorScope(''); setUnreadMessagesCount(0);
      setSchoolDataLoading(false); setScreenError(''); setMessagesError(''); setTimetableError(''); setTimetableErrorScope(''); setTimetableDataScope('');
      setTimetableLoading(false); setHomeMessagesLoading(false);
      return;
    }
    let alive = true;
    const generation = sessionGenerationRef.current;
    const controller = new AbortController();
    const scope = [user?.id, school.id, year.id, profileType].join(':');
    if (schoolDataScope.current !== scope) {
      schoolDataScope.current = scope;
      setMessagesFilter('all');
      setUnreadMessagesCount(0);
      setTimetable([]); setTimetableDataScope(''); setTimetableError(''); setTimetableErrorScope(''); setMessages([]); setMessagePagination(null); setTransportRows([]); setTransportRowsScope(''); setTransportErrorScope(''); setAttendance([]); setAttendanceRowsScope(''); setAttendanceError(''); setAttendanceErrorScope(''); setGrades([]); setStudentFinance(null); setFinanceError('');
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
      const timetableRequest = fetchTimetable(serverUrl, school.id, year.id, token, controller.signal)
        .then(result => { if (isCurrent()) { setTimetable(result.items); setTimetableDataScope(scope); setTimetableError(''); setTimetableErrorScope(''); } })
        .catch(error => {
          if (!isCurrent()) return;
          if (error instanceof ApiError && error.status === 401) expireSession();
          else { const message = errorMessage(error, language); setTimetableError(message); setTimetableErrorScope(scope); }
        })
        .finally(() => { if (isCurrent()) setTimetableLoading(false); });
      const messagesRequest = fetchSchoolMessages(serverUrl, school.id, token, 1, false, controller.signal)
        .then(result => { if (isCurrent()) { setMessages(result.items); setMessagePagination(result.pagination); setUnreadMessagesCount(normalizeUnreadCount(result.unread_count)); setMessagesError(''); } })
        .catch(error => {
          if (!isCurrent()) return;
          if (error instanceof ApiError && error.status === 401) expireSession();
          else setMessagesError(errorMessage(error, language));
        })
        .finally(() => { if (isCurrent()) setHomeMessagesLoading(false); });
      if (!school.permissions['services.manage']) setTransportRows([]);
      await Promise.all([timetableRequest, messagesRequest]);
      } finally { if (alive && generation === sessionGenerationRef.current) setSchoolDataLoading(false); }
    };
    void load();
     return () => { alive = false; controller.abort(); };
  }, [token, serverUrl, user?.id, schoolId, profileType, isSupportedProfile, year?.id, retryKey]);

  useEffect(() => {
    if (!token || !school || !year || !isSupportedProfile || !school.permissions['services.manage'] || !monthKey) {
      setTransportRows([]); setTransportRowsScope(''); setTransportLoading(false); setTransportError(''); setTransportErrorScope('');
      return;
    }
    let alive = true;
    const generation = sessionGenerationRef.current;
    const controller = new AbortController();
    const requestedScope = [user?.id, school.id, year.id, monthKey].join(':');
    if (transportRowsScope !== requestedScope) {
      setTransportRows([]);
      setTransportRowsScope('');
    }
    setTransportError('');
    setTransportErrorScope('');
    setTransportLoading(true);
    fetchTransportStudents(serverUrl, school.id, year.id, monthKey, token, controller.signal)
      .then(result => {
        if (alive && generation === sessionGenerationRef.current) {
          setTransportRows(result.items);
          setTransportRowsScope(requestedScope);
          setTransportError('');
          setTransportErrorScope('');
        }
      })
      .catch(error => {
        if (!alive || generation !== sessionGenerationRef.current) return;
        if (error instanceof ApiError && error.status === 401) expireSession();
        else { setTransportError(errorMessage(error, language)); setTransportErrorScope(requestedScope); }
      })
      .finally(() => { if (alive && generation === sessionGenerationRef.current) setTransportLoading(false); });
    return () => { alive = false; controller.abort(); };
  }, [token, serverUrl, user?.id, schoolId, year?.id, profileType, isSupportedProfile, monthKey, transportRetryKey]);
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
    const controller = new AbortController();
    setStudentsMoreLoading(false);
    setStudentsRefreshing(false);
    const scope = [user?.id, school.id, year.id, profileType].join(':');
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
        
        
        const result = await fetchStudents(serverUrl, school.id, year.id, 1, studentQuery, token, controller.signal);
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
    return () => { alive = false; clearTimeout(timer); controller.abort(); };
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
    if (!token || !school || !year || !messagePagination || messagesMoreLoading || messagePagination.current_page >= messagePagination.last_page) return;
    const generation = sessionGenerationRef.current;
    const requestedScope = [user?.id, school.id, year.id, profileType].join(':');
    const isCurrent = () => generation === sessionGenerationRef.current && schoolDataScope.current === requestedScope;
    setMessagesMoreLoading(true);
    try {
      const result = await fetchSchoolMessages(serverUrl, school.id, token, messagePagination.current_page + 1, messagesFilter === 'unread');
      if (!isCurrent()) return;
      setMessages(current => [...current, ...result.items.filter(item => !current.some(existing => existing.id === item.id))]);
      setMessagePagination(result.pagination);
      setUnreadMessagesCount(normalizeUnreadCount(result.unread_count));
      setMessagesError('');
    } catch (error) {
      if (!isCurrent()) return;
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setMessagesError(errorMessage(error, languageRef.current));
    } finally { if (isCurrent()) setMessagesMoreLoading(false); }
  };
  const refreshMessages = async () => {
    if (!token || !school || !year || messagesRefreshing) return;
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
      setUnreadMessagesCount(normalizeUnreadCount(result.unread_count));
    } catch (error) {
      if (!isCurrent()) return;
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setMessagesError(errorMessage(error, language));
    } finally { if (isCurrent()) setMessagesRefreshing(false); }
  };

  const changeMessagesFilter = async (filter: 'all' | 'unread') => {
    if (!token || !school || !year || filter === messagesFilter || messagesFilterLoading) return;
    const generation = sessionGenerationRef.current;
    const requestedScope = [user?.id, school.id, year.id, profileType].join(':');
    const isCurrent = () => generation === sessionGenerationRef.current && schoolDataScope.current === requestedScope;
    setMessagesError('');
    setMessagesFilterLoading(true);
    try {
      const result = await fetchSchoolMessages(serverUrl, school.id, token, 1, filter === 'unread');
      if (!isCurrent()) return;
      setMessages(result.items);
      setMessagePagination(result.pagination);
      setUnreadMessagesCount(normalizeUnreadCount(result.unread_count));
      setMessagesFilter(filter);
      setMessagesError('');
    } catch (error) {
      if (!isCurrent()) return;
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setMessagesError(errorMessage(error, languageRef.current));
    } finally { if (isCurrent()) setMessagesFilterLoading(false); }
  };
  useEffect(() => {
    if (!token || !school || !year || !selectedStudent) {
      financeDataScope.current = '';
      attendanceDataScope.current = '';
      setStudentFinance(null); setAttendance([]); setAttendanceRowsScope(''); setAttendanceError(''); setAttendanceErrorScope(''); setGrades([]); setStudentFinanceLoading(false); setAttendanceLoading(false); return;
    }
    let alive = true;
    const generation = sessionGenerationRef.current;
    const controller = new AbortController();
    const scope = [user?.id, school.id, year.id, selectedStudent.enrollment_id].join(':');
    if (financeDataScope.current !== scope) {
      financeDataScope.current = scope;
      setStudentFinance(null); setAttendance([]); setAttendanceRowsScope(''); setAttendanceError(''); setAttendanceErrorScope(''); setGrades([]);
      setFinanceError('');
      setScreenError('');
    }
const initialAttendanceScope = [scope, attendanceMonth || monthKey].join(':');
    if (attendanceDataScope.current !== initialAttendanceScope) {
      attendanceDataScope.current = initialAttendanceScope;
      setAttendance([]); setAttendanceRowsScope(''); setAttendanceError(''); setAttendanceErrorScope('');
    }
    setFinanceError('');
    setStudentFinanceLoading(true);
    const load = async () => {
      const results = await Promise.allSettled([
        fetchStudentFinance(serverUrl, school.id, selectedStudent.enrollment_id, year.id, token, controller.signal),
        MOBILE_FEATURES.grades
          ? fetchStudentGrades(serverUrl, school.id, selectedStudent.enrollment_id, year.id, token, controller.signal)
          : Promise.resolve({ grades: [] as GradeItem[] }),
      ]);
      if (!alive || generation !== sessionGenerationRef.current) return;
      if (results[0].status === 'fulfilled') { setStudentFinance(results[0].value); setFinanceError(''); }
      if (results[1].status === 'fulfilled') setGrades(results[1].value.grades);
      const failed = results[1].status === 'rejected' ? results[1] : null;
      if (failed?.status === 'rejected') {
        if (failed.reason instanceof ApiError && failed.reason.status === 401) expireSession();
        else setScreenError(errorMessage(failed.reason, language));
      }
      if (results[0].status === 'rejected' && !(results[0].reason instanceof ApiError && results[0].reason.status === 401)) setFinanceError(errorMessage(results[0].reason, language));
      if (alive && generation === sessionGenerationRef.current) setStudentFinanceLoading(false);
    };
    void load();
    return () => { alive = false; controller.abort(); };
  }, [token, serverUrl, user?.id, schoolId, year?.id, selectedStudent?.enrollment_id, monthKey, financeRetryKey]);

  useEffect(() => {
    if (!token || !school || !year || !selectedStudent || !(attendanceMonth || monthKey)) {
      attendanceDataScope.current = '';
      setAttendance([]); setAttendanceRowsScope(''); setAttendanceLoading(false); setAttendanceError(''); setAttendanceErrorScope('');
      return;
    }
    let alive = true;
    const generation = sessionGenerationRef.current;
    const controller = new AbortController();
    const fromMonth = attendanceMonth || monthKey;
    const requestedDataScope = [user?.id, school.id, year.id, selectedStudent.enrollment_id, fromMonth].join(':');
    attendanceDataScope.current = requestedDataScope;
    if (attendanceRowsScope !== requestedDataScope) {
      setAttendance([]);
      setAttendanceRowsScope('');
    }
    const { from, to } = monthDates(fromMonth, year);
    setAttendanceError('');
    setAttendanceErrorScope('');
    setAttendanceLoading(true);
    const load = async () => {
      try {
        const result = await fetchStudentAttendance(serverUrl, school.id, selectedStudent.enrollment_id, year.id, from, to, token, controller.signal);
        if (alive && generation === sessionGenerationRef.current) {
          setAttendance(result.items);
          setAttendanceRowsScope(requestedDataScope);
          setAttendanceError('');
          setAttendanceErrorScope('');
        }
      } catch (error) {
        if (!alive || generation !== sessionGenerationRef.current) return;
        if (error instanceof ApiError && error.status === 401) expireSession();
          else { setAttendanceError(errorMessage(error, language)); setAttendanceErrorScope(requestedDataScope); }
      } finally { if (alive && generation === sessionGenerationRef.current) setAttendanceLoading(false); }
    };
    void load();
    return () => { alive = false; controller.abort(); };
  }, [token, serverUrl, user?.id, schoolId, year?.id, selectedStudent?.enrollment_id, monthKey, attendanceMonth, attendanceRetryKey]);
  useEffect(() => {
    if (timetableRetryKey === 0 || timetableRetryHandled.current === timetableRetryKey) return;
    timetableRetryHandled.current = timetableRetryKey;
    if (!token || !school || !year || !isSupportedProfile) return;
    let alive = true;
    const controller = new AbortController();
    const scope = [user?.id, school.id, year.id, profileType].join(':');
    const generation = sessionGenerationRef.current;
    setTimetableLoading(true);
    setTimetableError('');
    void fetchTimetable(serverUrl, school.id, year.id, token, controller.signal)
      .then(result => { if (alive && generation === sessionGenerationRef.current) { setTimetable(result.items); setTimetableDataScope(scope); setTimetableErrorScope(''); } })
      .catch(error => {
        if (!alive || generation !== sessionGenerationRef.current) return;
        if (error instanceof ApiError && error.status === 401) expireSession();
        else { setTimetableError(errorMessage(error, languageRef.current)); setTimetableErrorScope(scope); }
      })
      .finally(() => { if (alive && generation === sessionGenerationRef.current) setTimetableLoading(false); });
    return () => { alive = false; controller.abort(); };
  }, [timetableRetryKey, token, user?.id, schoolId, profileType, year?.id, isSupportedProfile, serverUrl]);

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

  useEffect(() => {
    if (!MOBILE_FEATURES.homework || !['home', 'homework', 'homeworkDetail'].includes(route) || !token || !user || !school || !year || !selectedStudent || !activeStudentDataScope) return;
    const controller = new AbortController();
    const requestedScope = activeStudentDataScope;
    const requestedToken = token!;
    const generation = sessionGenerationRef.current;
    setHomeworkSummaryState(current => ({ scope: requestedScope, data: current.scope === requestedScope ? current.data : null, loading: true, error: '' }));
    void fetchHomeworkSummary(serverUrl, school.id, selectedStudent.enrollment_id, year.id, requestedToken, controller.signal)
      .then(data => {
        if (controller.signal.aborted || homeworkSummaryScopeRef.current !== requestedScope || activeSessionTokenRef.current !== requestedToken || sessionGenerationRef.current !== generation) return;
        setHomeworkSummaryState({ scope: requestedScope, data, loading: false, error: '' });
      })
      .catch(error => {
        if (controller.signal.aborted || homeworkSummaryScopeRef.current !== requestedScope || activeSessionTokenRef.current !== requestedToken || sessionGenerationRef.current !== generation) return;
        if (error instanceof ApiError && error.status === 401) { expireSession(); return; }
        setHomeworkSummaryState(current => ({ scope: requestedScope, data: current.scope === requestedScope ? current.data : null, loading: false, error: errorMessage(error, languageRef.current) }));
      });
    return () => controller.abort();
  }, [activeStudentDataScope, homeworkSummaryRetryKey, route, school, selectedStudent, serverUrl, token, user, year]);

  const refreshHomeworkSummary = useCallback(() => setHomeworkSummaryRetryKey(value => value + 1), []);

  const saveServerUrl = async () => {
    const value = urlDraft.trim().replace(/\/$/, '');
    if (!isAllowedServerUrl(value, __DEV__)) {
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
    if (!isAllowedServerUrl(serverUrl, __DEV__)) {
      setLoginError('Une connexion HTTPS est requise pour protéger votre compte.');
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

  if (startupLoading) return <SafeAreaProvider><SafeAreaView style={styles.loading} edges={['top', 'bottom']}><StatusBar style={darkMode ? 'light' : 'dark'} /><AppLoadingState style={{ flex: 1, width: '100%' }}><ScreenLoadingSkeleton /></AppLoadingState></SafeAreaView></SafeAreaProvider>;

  const completeOnboarding = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.onboardingCompleted, 'true').catch(() => undefined);
    setOnboardingComplete(true);
  };
  if (!onboardingComplete) return <SafeAreaProvider><SafeAreaView style={styles.root} edges={['bottom']}><StatusBar style={darkMode ? 'light' : 'dark'} translucent backgroundColor="transparent" /><OnboardingScreen darkMode={darkMode} onDone={() => { void completeOnboarding(); }} /></SafeAreaView></SafeAreaProvider>;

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

  const navigateFromMenu = (destination: 'home' | 'students' | 'school' | 'finance' | 'messages' | 'announcements' | 'profile') => {
    setMenuOpen(false);
    setPortalOpen(false);
    if (destination === 'students') {
      if (isParentAccount) { setStudentQuery(''); appNavigation.navigate('children', { replace: true }); }
      return;
    }
    if (destination === 'finance') { if (isSupportedProfile) openPayments(); return; }
    appNavigation.navigate(routeFromMenuDestination(destination), { replace: true });
  };

  const studentsListView = <StudentsScreen rows={studentsForScope} query={studentQuery} setQuery={setStudentQuery} loading={studentsLoading || studentsPending} moreLoading={studentsMoreLoading} canLoadMore={Boolean(studentPaginationForScope && studentPaginationForScope.current_page < studentPaginationForScope.last_page)} loadMore={loadMoreStudents} total={studentsTotalForScope} select={student => { setSelectedStudent(student); setStudentQuery(''); appNavigation.navigate('finance'); }} hasError={Boolean(studentsLoadFailed || (studentsError && studentsDataScope === studentScope))} errorText={studentsError} retry={() => setRetryKey(value => value + 1)} schoolYearAvailable={schoolYearAvailable} darkMode={darkMode} />;

  return <SafeAreaProvider><SafeAreaView style={styles.root} edges={safeAreaEdges}>
    <StatusBar style={darkMode || headerVisible ? 'light' : 'dark'} translucent={headerVisible || loginVisible} backgroundColor={headerVisible || loginVisible ? 'transparent' : undefined} />
    {token && menuOpen && !portalOpen && !showSettings ? <MenuScreen name={user?.name || ''} schoolName={school?.name || ''} avatarUrl={user?.avatar_url} unreadCount={unreadMessagesCount} darkMode={darkMode} isStudentAccount={isStudentAccount} showFamilyNavigation={isParentAccount} isSupportedProfile={isSupportedProfile} appearanceMode={!hasExplicitThemePreference.current ? 'system' : darkMode ? 'dark' : 'light'} onSelectAppearance={selectAppearanceMode} language={language} changeLanguage={setLanguage} close={() => setMenuOpen(false)} navigate={navigateFromMenu} logout={() => { void logout(); }} /> : <AppLayout
      header={token ? <AppHeader darkMode={darkMode} userName={user?.name ?? ''} avatarUrl={user?.avatar_url} onProfile={() => appNavigation.navigate('profile')} schoolName={school?.name || ''} yearName={year?.name || ''} unreadMessages={unreadMessagesCount} showActions={!showSettings} showMessages={isSupportedProfile} onMenu={() => setMenuOpen(true)} onMessages={() => navigateFromMenu('messages')} /> : null}
      navigation={token && !portalOpen && !showSettings && isSupportedProfile ? <BottomNavigation activeTab={activeMenuDestination} onTabPress={navigateFromMenu} unreadMessages={unreadMessagesCount} darkMode={darkMode} showStudentsTab={isParentAccount} /> : null}
    >

    {showSettings || !serverUrl ? <SettingsScreen draft={urlDraft} setDraft={setUrlDraft} error={loginError} save={saveServerUrl} forget={serverUrl ? forgetAddress : undefined} back={serverUrl ? () => setShowSettings(false) : undefined} />
      : !token ? <LoginScreen username={username} setUsername={setUsername} password={password} setPassword={setPassword} error={loginError} busy={loginBusy} login={login} darkMode={darkMode} secureTransport={serverUrl.trim().toLowerCase().startsWith('https://')} />
        : portalOpen ? <View style={styles.portalWrap}><TouchableOpacity style={styles.portalBack} onPress={() => setPortalOpen(false)}><Text style={styles.portalBackText}>‹  Retour à l’application</Text></TouchableOpacity><WebView key={serverUrl} source={{ uri: serverUrl }} startInLoadingState renderLoading={() => <View style={{ flex: 1 }}><ScreenLoadingSkeleton /></View>} /> </View>
          : <>
            {ROUTE_PRESENTATION[route].showPageHeader ? <PageHeader route={route} darkMode={darkMode} onBack={route === 'children' ? undefined : () => { if (appNavigation.canGoBack) appNavigation.back(); else appNavigation.navigate('home', { replace: true }); }} /> : null}
                        {schools.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.schoolPicker}>{schools.map(item => <TouchableOpacity key={item.id} style={[styles.schoolChip, item.id === schoolId && styles.schoolChipActive]} onPress={() => { setSchoolId(item.id); setSelectedStudent(null); setStudentQuery(''); setHomeworkDetailId(null); setAnnouncementId(null); if (route === 'homeworkDetail') appNavigation.navigate('homework', { replace: true }); if (route === 'announcementDetail') appNavigation.navigate('announcements', { replace: true }); }}><Text style={[styles.schoolChipText, item.id === schoolId && styles.schoolChipTextActive]}>{item.name}</Text></TouchableOpacity>)}</ScrollView> : null}
            {screenError && route !== 'home' && route !== 'finance' && !['timetable', 'attendance', 'transport', 'homework', 'homeworkDetail'].includes(schoolPage) && !(route === 'children' && !students.length && studentsError) ? <View style={[styles.errorBanner, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}><Text style={[styles.error, { flex: 1, minWidth: 0, marginTop: 0 }]}>{screenError}</Text><TouchableOpacity accessibilityRole="button" onPress={() => setRetryKey(value => value + 1)} style={styles.secondaryButton}><Text style={styles.secondaryText}>{t(language, 'Réessayer')}</Text></TouchableOpacity><TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} onPress={() => setScreenError('')}><Text style={styles.error}>×</Text></TouchableOpacity></View> : null}
            {!year ? <View style={[styles.content, { flex: 1, paddingHorizontal: responsive.pageGutter }]}><Panel title="Année scolaire indisponible"><Text style={styles.muted}>Aucune année scolaire n’est configurée pour cet établissement.</Text></Panel></View> : route === 'announcements' || route === 'announcementDetail' ? <AnnouncementScreen key={`${activeSchoolDataScope}:${route}`} serverUrl={serverUrl} schoolId={school?.id ?? ''} yearId={year?.id ?? ''} token={token ?? ''} darkMode={darkMode} announcementId={route === 'announcementDetail' ? announcementId : null} openDetail={id => { setAnnouncementId(id); appNavigation.navigate('announcementDetail'); }} onBack={() => { if (appNavigation.canGoBack) appNavigation.back(); else appNavigation.navigate('announcements', { replace: true }); }} /> : <ScrollView ref={pageScrollRef} key={route === 'homeworkDetail' ? 'homework' : route} onScroll={event => appNavigation.recordScroll(event.nativeEvent.contentOffset.y)} scrollEventThrottle={16} style={{ flex: 1 }} contentContainerStyle={[styles.content, { paddingHorizontal: responsive.pageGutter, paddingBottom: responsive.sectionGap + 40 }]} keyboardShouldPersistTaps="handled" refreshControl={route === 'children' ? <RefreshControl refreshing={studentsRefreshing} onRefresh={refreshStudents} tintColor={darkMode ? '#34D399' : C.blue} colors={[darkMode ? '#34D399' : C.blue]} /> : undefined}>
              {route === 'home' && (isSupportedProfile ? <HomeScreen isStudentAccount={isStudentAccount} profileType={profileType} timetable={timetableForContext} loading={timetableLoadingForContext} hasError={Boolean(timetableErrorForContext)} retryTimetable={() => setTimetableRetryKey(value => value + 1)} unreadMessages={unreadMessagesCount} userName={user?.name} attendance={attendanceForContext} attendanceLoading={attendanceLoadingForContext} attendanceError={attendanceErrorForContext} attendancePeriod={attendanceMonth || monthKey} retryAttendance={() => setAttendanceRetryKey(value => value + 1)} finance={studentFinanceForContext} financeLoading={studentFinanceLoading} financeError={financeErrorForContext} retryFinance={() => setFinanceRetryKey(value => value + 1)} messages={schoolDataReady ? messages : []} messagesLoading={!schoolDataReady || homeMessagesLoading} messagesError={messagesError} retryMessages={refreshMessages} canViewTransport={Boolean(school?.permissions['services.manage'])} selectedStudent={selectedStudent} students={studentsForScope} studentTotal={studentsTotalForScope} studentsLoading={studentsLoading || studentsPending} studentError={studentsLoadFailed} studentErrorText={studentsError} retryStudents={() => setStudentsRetryKey(value => value + 1)} studentsResolved={studentsResolved} yearName={year?.name ?? ''} schoolYearAvailable={schoolYearAvailable} schoolName={school?.name ?? ''} avatarUrl={user?.avatar_url} darkMode={darkMode} onStudentSelect={setSelectedStudent} openStudents={openStudents} openProfile={() => appNavigation.navigate('profile')} openPayments={openPayments} openMessages={() => appNavigation.navigate('messages')} openAnnouncements={() => appNavigation.navigate('announcements')} openAnnouncementDetail={id => { setAnnouncementId(id); appNavigation.navigate('announcementDetail'); }} newsServerUrl={serverUrl} newsSchoolId={school?.id ?? ''} newsYearId={year?.id ?? ''} newsToken={token ?? ''} openSchoolPage={page => appNavigation.navigate(routeFromSchoolPage(page))} homeworkSummary={homeworkSummaryForContext} homeworkSummaryLoading={homeworkSummaryLoadingForContext} homeworkSummaryError={homeworkSummaryErrorForContext || undefined} retryHomeworkSummary={refreshHomeworkSummary} openHomework={() => appNavigation.navigate(routeFromSchoolPage('homework'))} openHomeworkDetail={openHomeworkDetail} /> : <EmptyState icon="shield" title="Profil non pris en charge" description="Ce type de compte ne dispose pas d’un espace mobile famille ou élève." />)}
              {route === 'finance' ? selectedStudent
                ? <StudentFinanceScreen student={selectedStudent} finance={studentFinanceForContext} loading={studentFinanceLoading} hasError={Boolean(financeErrorForContext)} errorMessage={financeErrorForContext} onRetry={() => setFinanceRetryKey(value => value + 1)} darkMode={darkMode} scopeKey={activeStudentDataScope} students={studentsForScope} studentTotal={studentsTotalForScope} yearName={year?.name ?? ''} onStudentSelect={setSelectedStudent} />
                : studentsLoadFailed ? <SchoolProfileState kind="error" darkMode={darkMode} errorMessage={studentsError} onRetry={() => setRetryKey(value => value + 1)} /> : studentsPending ? <FinanceLoadingSkeleton /> : isStudentAccount ? <SchoolProfileState kind={studentsTotalForScope > 1 ? 'student-ambiguous' : 'student-empty'} darkMode={darkMode} /> : studentsListView : null}
              {route === 'children' ? studentsListView : null}
              {schoolPageFromRoute(route) && <SchoolScreen page={schoolPage} loading={schoolPage === 'timetable' ? timetableLoadingForContext : schoolPage === 'home' ? !schoolDataReady || schoolDataLoading : schoolPage === 'transport' ? transportLoadingForContext : schoolPage === 'messages' ? !schoolDataReady || schoolDataLoading || messagesFilterLoading : schoolPage === 'attendance' ? attendanceLoadingForContext : studentFinanceLoading} hasError={schoolPage === 'timetable' ? Boolean(timetableErrorForContext) : schoolPage === 'attendance' ? Boolean(attendanceErrorForContext) : schoolPage === 'transport' ? Boolean(transportErrorForContext) : schoolPage === 'messages' ? Boolean(messagesError) : Boolean(screenError)} errorMessage={schoolPage === 'timetable' ? timetableErrorForContext : schoolPage === 'attendance' ? attendanceErrorForContext : schoolPage === 'transport' ? transportErrorForContext : schoolPage === 'messages' ? messagesError : screenError} onRetry={() => setRetryKey(value => value + 1)} setPage={setSchoolPage} openStudents={openStudents} students={studentsForScope} studentTotal={studentsTotalForScope} studentsLoading={studentsLoading || studentsPending} studentsError={studentsLoadFailed} studentsResolved={studentsResolved} canLoadMoreStudents={Boolean(studentPaginationForScope && studentPaginationForScope.current_page < studentPaginationForScope.last_page)} studentsMoreLoading={studentsMoreLoading} loadMoreStudents={loadMoreStudents} onStudentSelect={setSelectedStudent} timetable={timetableForContext} timetableLoading={timetableLoadingForContext} timetableHasResolved={timetableReadyForContext} timetableError={timetableErrorForContext} onRetryTimetable={() => setTimetableRetryKey(value => value + 1)} dataScopeKey={activeSchoolDataScope} messages={schoolDataReady ? messages : []} unreadMessagesCount={unreadMessagesCount} messageCanLoadMore={Boolean(messagePagination && messagePagination.current_page < messagePagination.last_page)} messagesMoreLoading={messagesMoreLoading} loadMoreMessages={loadMoreMessages} attendance={attendanceForContext} attendanceLoading={attendanceLoadingForContext} attendanceHasResolved={attendanceReadyForContext} attendanceError={attendanceErrorForContext} onRetryAttendance={() => setAttendanceRetryKey(value => value + 1)} grades={gradesForContext} transport={transportForContext} transportMonth={monthKey} transportLoading={transportLoadingForContext} transportHasResolved={transportReadyForContext} transportError={transportErrorForContext} onRetryTransport={() => setTransportRetryKey(value => value + 1)} selectedStudent={selectedStudent} canViewTransport={Boolean(school?.permissions['services.manage'])} month={attendanceMonth || monthKey} onMonthChange={setAttendanceMonth} yearName={year?.name ?? ''} yearStartsOn={year?.starts_on ?? ''} yearEndsOn={year?.ends_on ?? ''} schoolName={school?.name ?? ''} darkMode={darkMode} isStudentAccount={isStudentAccount} profileType={profileType} schoolYearAvailable={schoolYearAvailable} studentErrorMessage={studentsError} studentAvatarUrl={user?.avatar_url} serverUrl={serverUrl} schoolId={school?.id ?? ''} yearId={year?.id ?? ''} token={token ?? ''} homeworkScopeKey={activeStudentDataScope} homeworkDetailId={homeworkDetailId} canWriteHomework={MOBILE_FEATURES.homeworkProgress} onHomeworkOpenDetail={openHomeworkDetail} onHomeworkUnauthorized={homeworkUnauthorized} onHomeworkStudentSelect={selectHomeworkStudent} homeworkSummary={homeworkSummaryForContext} homeworkSummaryLoading={homeworkSummaryLoadingForContext} homeworkSummaryError={homeworkSummaryErrorForContext || undefined} onRetryHomeworkSummary={refreshHomeworkSummary} onRefreshHomeworkSummary={refreshHomeworkSummary} homeworkListVisibleBehindDetail={homeworkListVisibleBehindDetail} messagesError={messagesError} messagesRefreshing={messagesRefreshing} refreshMessages={refreshMessages} retryMessages={refreshMessages} messagesFilter={messagesFilter} changeMessagesFilter={changeMessagesFilter} />}
                            {route === 'profile' && user && <ProfileScreen user={user} schoolName={school?.name ?? ''} profileType={profileType} darkMode={darkMode} currentPassword={currentPassword} setCurrentPassword={setCurrentPassword} newPassword={newPassword} setNewPassword={setNewPassword} confirmation={passwordConfirmation} setConfirmation={setPasswordConfirmation} busy={passwordBusy} error={passwordError} success={passwordSuccess} savePassword={changePassword} />}
            </ScrollView>}
          </>}
    </AppLayout>}
  </SafeAreaView></SafeAreaProvider>;
}

