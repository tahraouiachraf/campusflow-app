import AsyncStorage from '@react-native-async-storage/async-storage';
import { isRunningInExpoGo } from 'expo';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState, Appearance, RefreshControl, ScrollView, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { LanguageProvider, Text, t, useLanguage, useSetLanguage } from '@/i18n';
import { CampusIcon } from '@/components/CampusIcon';
import { AppHeader } from '@/components/AppHeader';
import { AppLayout } from '@/components/AppLayout';
import { BottomNavigation } from '@/components/BottomNavigation';
import type { BottomTab } from '@/components/BottomNavigation';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { ApiError } from '@/api';
import type { ApiSchool, ApiStudent } from '@/api';
import { C, setThemeMode, styles } from '@/theme';
import { currentSchoolMonth, errorMessage, monthDates, tabTitle } from '@/utils';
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
import { createAndShareReceiptPdf, saveReceiptPdf } from '@/services/receiptPdf';
import * as SecureStore from 'expo-secure-store';
import { DEFAULT_SERVER_URL, MOBILE_FEATURES } from '@/config/app';
import { STORAGE_KEYS } from '@/config/storageKeys';
import { getActiveBottomTab } from '@/navigation/activeTab';
import { authenticate, endSession, fetchAccessibleSchools, fetchCurrentUser, updatePassword } from '@/features/auth/services/authApi';
import { useResponsive } from '@/shared/hooks/useResponsive';
import { fetchSchoolMessages, fetchTimetable, fetchTransportStudents, fetchUnreadMessages } from '@/features/school/services/schoolApi';
import { fetchStudents } from '@/features/students/services/studentsApi';
import { fetchStudentAttendance, fetchStudentFinance, fetchStudentGrades } from '@/features/finance/services/studentFinanceApi';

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
  const setLanguage = useSetLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  setThemeMode(darkMode);

  useEffect(() => {
    let alive = true;
    void AsyncStorage.getItem(STORAGE_KEYS.darkMode).then(value => {
      if (!alive || value === null) return;
      const enabled = value === 'true';
      setDarkMode(enabled);
      Appearance.setColorScheme(enabled ? 'dark' : 'light');
    }).catch(() => undefined);
    return () => { alive = false; };
  }, []);

  const toggleDarkMode = (enabled: boolean) => {
    setDarkMode(enabled);
    Appearance.setColorScheme(enabled ? 'dark' : 'light');
    void AsyncStorage.setItem(STORAGE_KEYS.darkMode, String(enabled)).catch(() => undefined);
  };
  const { width } = useWindowDimensions();
  const responsive = useResponsive();
  const compact = width < 430;
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [urlDraft, setUrlDraft] = useState(DEFAULT_SERVER_URL);
  const [showSettings, setShowSettings] = useState(false);
  const [startupLoading, setStartupLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<LoginResult['user'] | null>(null);
  const [schools, setSchools] = useState<ApiSchool[]>([]);
  const [schoolId, setSchoolId] = useState('');
  const [tab, setTab] = useState<Tab>('home');
  const [schoolPage, setSchoolPage] = useState<SchoolPage>('home');
  const [schoolPageOpenedFromHome, setSchoolPageOpenedFromHome] = useState(false);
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
  const [studentPage, setStudentPage] = useState<'list' | 'finance'>('list');
  const [studentFinance, setStudentFinance] = useState<StudentFinance | null>(null);
  const [studentFinanceLoading, setStudentFinanceLoading] = useState(false);
  const [schoolDataLoading, setSchoolDataLoading] = useState(false);
  const [receiptBusy, setReceiptBusy] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<AttendanceItem[]>([]);
  const [grades, setGrades] = useState<GradeItem[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState('');
  const [timetable, setTimetable] = useState<TimetableItem[]>([]);
  const [transportRows, setTransportRows] = useState<TransportItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [messagesMoreLoading, setMessagesMoreLoading] = useState(false);
  const [messagesRefreshing, setMessagesRefreshing] = useState(false);
  const [messagesError, setMessagesError] = useState('');
  const [messagesFilter, setMessagesFilter] = useState<'all' | 'unread'>('all');
  const [messagesFilterLoading, setMessagesFilterLoading] = useState(false);
  const [messagePagination, setMessagePagination] = useState<Pagination | null>(null);
  const studentDataScope = useRef('');
  const schoolDataScope = useRef('');
  const financeDataScope = useRef('');
  const attendanceDataScope = useRef('');
  const [portalOpen, setPortalOpen] = useState(false);
  const seenUnreadMessages = React.useRef(new Map<string, Set<string>>());

  const school = schools.find(item => item.id === schoolId) ?? null;
  const year = school?.current_year ?? null;
  const studentScope = user && school && year ? `${user.id}:${school.id}:${year.id}` : '';
  const studentScopeRef = useRef(studentScope);
  studentScopeRef.current = studentScope;
  const studentQueryRef = useRef(studentQuery);
  studentQueryRef.current = studentQuery;
  const studentsResolved = Boolean(studentScope && studentsResolvedScope === studentScope);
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
    if (!studentScope || !studentsForScope.some(item => item.enrollment_id === student.enrollment_id)) return;
    setSelectedStudentValue(student);
    setSelectedStudentScope(studentScope);
  }, [studentScope, studentsForScope]);
  const clearStudentScopeData = () => {
    studentDataScope.current = '';
    financeDataScope.current = '';
    attendanceDataScope.current = '';
    setSelectedStudent(null);
    setStudents([]); setStudentPagination(null); setStudentsTotal(0); setStudentsError('');
    setStudentsDataScope(''); setStudentsResolvedScope(''); setStudentsErrorScope('');
    setStudentsLoading(false); setStudentsRefreshing(false); setStudentsMoreLoading(false);
    setStudentQuery(''); setStudentPage('list');
    setStudentFinance(null); setAttendance([]); setGrades([]);
  };
  const activeMenuDestination: BottomTab = getActiveBottomTab(tab, schoolPage);
  const headerVisible = Boolean(token && !portalOpen && !showSettings);
  const loginVisible = Boolean(!token && serverUrl && !showSettings && onboardingComplete);
  const safeAreaEdges: ('top' | 'bottom')[] = headerVisible || loginVisible ? (headerVisible && !menuOpen ? [] : ['bottom']) : ['top', 'bottom'];
  const monthKey = useMemo(() => currentSchoolMonth(year), [year?.id, year?.starts_on, year?.ends_on]);

  useEffect(() => { if (monthKey && !attendanceMonth) setAttendanceMonth(monthKey); }, [monthKey, attendanceMonth]);

  useEffect(() => {
    let alive = true;
    const restoreSession = async () => {
      let savedUrl = '';
      try {
        const [url, stored] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.serverUrl),
          SecureStore.getItemAsync(STORAGE_KEYS.session),
        ]);
        const onboarding = await AsyncStorage.getItem(STORAGE_KEYS.onboardingCompleted);
        if (!alive) return;
        setOnboardingComplete(onboarding === 'true');
        savedUrl = url?.trim() || DEFAULT_SERVER_URL;
        if (!url?.trim()) await AsyncStorage.setItem(STORAGE_KEYS.serverUrl, savedUrl);
        setServerUrl(savedUrl); setUrlDraft(savedUrl);
        if (stored) {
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
                setToken(session.token);
                setUser({ ...profile, schools: accessibleSchools });
                setSchools(accessibleSchools);
                setSchoolId(accessibleSchools[0].id);
                setLoginError('');
              }
            } catch (error) {
              if (error instanceof ApiError && error.status === 401) {
                await SecureStore.deleteItemAsync(STORAGE_KEYS.session);
                if (alive) setLoginError('Votre session a expiré. Connectez-vous de nouveau.');
              } else if (alive) {
                setLoginError('Connexion impossible pour vérifier votre session. Vérifiez le réseau puis reconnectez-vous.');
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
    if (!token || !school) return;
    let alive = true;
    let appIsActive = AppState.currentState === 'active';
    let notificationsAllowed = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const refreshUnread = async () => {
      if (!appIsActive) return;
      try {
        const result = await fetchUnreadMessages(serverUrl, school.id, token);
        if (!alive) return;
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
        if (error instanceof ApiError && error.status === 401) expireSession();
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
  }, [token, serverUrl, schoolId]);

  useEffect(() => {
    let alive = true;
    let subscription: { remove: () => void } | undefined;
    void getNotificationsModule().then(Notifications => {
      if (!alive || !Notifications) return;
      subscription = Notifications.addNotificationResponseReceivedListener(response => {
        const data = response.notification.request.content.data;
        const destinationSchoolId = typeof data.schoolId === 'string' ? data.schoolId : '';
        if (destinationSchoolId && schools.some(item => item.id === destinationSchoolId)) setSchoolId(destinationSchoolId);
        setPortalOpen(false);
        setTab('school');
        setSchoolPage('messages');
      });
    }).catch(() => undefined);
    return () => { alive = false; subscription?.remove(); };
  }, [schools]);

  useEffect(() => {
    if (!token || !school || !year) return;
    let alive = true;
    const scope = `${school.id}:${year.id}`;
    if (schoolDataScope.current !== scope) {
      schoolDataScope.current = scope;
      setMessagesFilter('all');
      setTimetable([]); setMessages([]); setMessagePagination(null); setTransportRows([]); setAttendance([]); setGrades([]);
      setSelectedStudent(null);
    }
    setSchoolDataLoading(true);
    setScreenError('');
    setMessagesError('');
    const load = async () => {
      try {
      const [timetableResult, messagesResult] = await Promise.allSettled([
        fetchTimetable(serverUrl, school.id, year.id, token),
        fetchSchoolMessages(serverUrl, school.id, token),
      ]);
      if (!alive) return;
      if (timetableResult.status === 'fulfilled') setTimetable(timetableResult.value.items);
      if (messagesResult.status === 'fulfilled') { setMessages(messagesResult.value.items); setMessagePagination(messagesResult.value.pagination); setUnreadMessagesCount(messagesResult.value.unread_count); }
      else setMessagesError(errorMessage(messagesResult.reason, language));
      const failed = timetableResult.status === 'rejected' ? timetableResult : undefined;
      if (failed?.status === 'rejected') {
        if (failed.reason instanceof ApiError && failed.reason.status === 401) expireSession();
        else setScreenError(errorMessage(failed.reason, language));
      }
      if (school.permissions['services.manage'] && monthKey) {
        try {
          const result = await fetchTransportStudents(serverUrl, school.id, year.id, monthKey, token);
          if (alive) setTransportRows(result.items);
        } catch (error) {
          if (alive && error instanceof ApiError && error.status === 401) expireSession();
        }
      } else setTransportRows([]);
      } finally { if (alive) setSchoolDataLoading(false); }
    };
    void load();
    return () => { alive = false; };
  }, [token, serverUrl, schoolId, year?.id, monthKey, retryKey]);

  useEffect(() => {
    if (!token || !school || !year) return;
    let alive = true;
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
        if (alive) {
          setStudents(result.items); setStudentPagination(result.pagination); setStudentsDataScope(scope);
          setStudentsError(''); setStudentsErrorScope(''); setScreenError('');
          if (!studentQuery.trim()) { setStudentsTotal(result.pagination.total); setStudentsResolvedScope(scope); }
        }
      } catch (error) {
        if (alive) {
          if (error instanceof ApiError && error.status === 401) expireSession();
          else { setStudentsError(errorMessage(error, language)); setScreenError(errorMessage(error, language)); if (!studentQuery.trim()) { setStudentsResolvedScope(scope); setStudentsErrorScope(scope); } }
        }
      } finally { if (alive) setStudentsLoading(false); }
    }, 250);
    return () => { alive = false; clearTimeout(timer); };
  }, [token, serverUrl, studentScope, studentQuery, retryKey]);

  useEffect(() => {
    if (studentQuery.trim() || !studentsResolved || studentsLoadFailed) return;
    if (studentsTotal === 0) { if (selectedStudent) setSelectedStudent(null); return; }
    if (!studentsForScope.length) return;
    if (selectedStudentScope === studentScope && selectedStudentValue) {
      const refreshed = studentsForScope.find(item => item.enrollment_id === selectedStudentValue.enrollment_id);
      if (refreshed) {
        if (refreshed !== selectedStudentValue) { setSelectedStudentValue(refreshed); }
        return;
      }
      if (studentsTotal > studentsForScope.length) return;
    }
    setSelectedStudent(studentsForScope[0]);
  }, [studentQuery, studentsResolved, studentsLoadFailed, studentsTotal, studentsForScope, selectedStudent, selectedStudentScope, selectedStudentValue, studentScope, setSelectedStudent]);

  const loadMoreStudents = async () => {
    if (!token || !school || !year || !studentsResolved || !studentPaginationForScope || studentsMoreLoading || studentPaginationForScope.current_page >= studentPaginationForScope.last_page) return;
    const requestedScope = studentScope;
    const requestedQuery = studentQuery;
    setStudentsMoreLoading(true);
    try {
      
      
      const result = await fetchStudents(serverUrl, school.id, year.id, studentPaginationForScope.current_page + 1, studentQuery, token);
      if (studentScopeRef.current !== requestedScope || studentQueryRef.current !== requestedQuery) return;
      setStudents(current => [...current, ...result.items.filter(item => !current.some(existing => existing.enrollment_id === item.enrollment_id))]);
      setStudentPagination(result.pagination);
      setStudentsDataScope(studentScope);
      setStudentsError(''); setStudentsErrorScope('');
      setScreenError('');
    } catch (error) {
      if (studentScopeRef.current !== requestedScope || studentQueryRef.current !== requestedQuery) return;
      if (error instanceof ApiError && error.status === 401) expireSession();
      else { setStudentsError(errorMessage(error, language)); setScreenError(errorMessage(error, language)); }
    } finally { if (studentScopeRef.current === requestedScope && studentQueryRef.current === requestedQuery) setStudentsMoreLoading(false); }
  };

  const refreshStudents = async () => {
    if (!token || !school || !year || studentsRefreshing) return;
    const requestedScope = studentScope;
    const requestedQuery = studentQuery;
    setStudentsRefreshing(true);
    try {
      const result = await fetchStudents(serverUrl, school.id, year.id, 1, studentQuery, token);
      if (studentScopeRef.current !== requestedScope || studentQueryRef.current !== requestedQuery) return;
      setStudents(result.items);
      setStudentPagination(result.pagination);
      setStudentsDataScope(studentScope);
      setStudentsError('');
      if (!studentQuery.trim()) { setStudentsTotal(result.pagination.total); setStudentsResolvedScope(studentScope); }
      setScreenError('');
    } catch (error) {
      if (studentScopeRef.current !== requestedScope || studentQueryRef.current !== requestedQuery) return;
      if (error instanceof ApiError && error.status === 401) expireSession();
      else { setStudentsError(errorMessage(error, language)); setScreenError(errorMessage(error, language)); if (!studentQuery.trim()) { setStudentsResolvedScope(studentScope); setStudentsErrorScope(studentScope); } }
    } finally { if (studentScopeRef.current === requestedScope && studentQueryRef.current === requestedQuery) setStudentsRefreshing(false); }
  };

  const loadMoreMessages = async () => {
    if (!token || !school || !messagePagination || messagesMoreLoading || messagePagination.current_page >= messagePagination.last_page) return;
    setMessagesMoreLoading(true);
    try {
      const result = await fetchSchoolMessages(serverUrl, school.id, token, messagePagination.current_page + 1, messagesFilter === 'unread');
      setMessages(current => [...current, ...result.items.filter(item => !current.some(existing => existing.id === item.id))]);
      setMessagePagination(result.pagination);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setMessagesError(errorMessage(error, language));
    } finally { setMessagesMoreLoading(false); }
  };

  const refreshMessages = async () => {
    if (!token || !school || messagesRefreshing) return;
    setMessagesRefreshing(true);
    setMessagesError('');
    try {
      const result = await fetchSchoolMessages(serverUrl, school.id, token, 1, messagesFilter === 'unread');
      setMessages(result.items);
      setMessagePagination(result.pagination);
      setUnreadMessagesCount(result.unread_count);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setMessagesError(errorMessage(error, language));
    } finally { setMessagesRefreshing(false); }
  };

  const changeMessagesFilter = async (filter: 'all' | 'unread') => {
    if (!token || !school || filter === messagesFilter || messagesFilterLoading) return;
    setMessagesFilter(filter);
    setMessages([]);
    setMessagePagination(null);
    setMessagesError('');
    setMessagesFilterLoading(true);
    try {
      const result = await fetchSchoolMessages(serverUrl, school.id, token, 1, filter === 'unread');
      setMessages(result.items);
      setMessagePagination(result.pagination);
      setUnreadMessagesCount(result.unread_count);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setMessagesError(errorMessage(error, language));
    } finally { setMessagesFilterLoading(false); }
  };

  const handlePaymentReceipt = async (payment: StudentFinance['payments']['items'][number], action: 'save' | 'share') => {
    if (!school || !selectedStudent || payment.cancelled_at || payment.cancellation_reason) return;
    setReceiptBusy(`${payment.number}:${action}`);
    const receipt = {
      schoolName: school.name,
      studentName: `${selectedStudent.first_name} ${selectedStudent.last_name}`,
      studentReference: selectedStudent.reference,
      classroom: selectedStudent.classroom,
      receiptNumber: payment.number,
      paidOn: payment.paid_on,
      amountCents: payment.amount_cents,
      method: payment.method,
      reference: payment.reference ?? null,
    };
    try {
      if (action === 'save') await saveReceiptPdf(receipt);
      else await createAndShareReceiptPdf(receipt);
    } catch (error) {
      Alert.alert(t(language, 'Reçu PDF indisponible'), errorMessage(error, language));
    } finally { setReceiptBusy(null); }
  };



  useEffect(() => {
    if (!token || !school || !year || !selectedStudent) {
      financeDataScope.current = '';
      attendanceDataScope.current = '';
      setStudentFinance(null); setAttendance([]); setGrades([]); setStudentFinanceLoading(false); setAttendanceLoading(false); return;
    }
    let alive = true;
    const scope = `${school.id}:${year.id}:${selectedStudent.enrollment_id}`;
    if (financeDataScope.current !== scope) {
      financeDataScope.current = scope;
      setStudentFinance(null); setAttendance([]); setGrades([]);
    }
    if (attendanceDataScope.current !== `${scope}:${attendanceMonth || monthKey}`) {
      attendanceDataScope.current = `${scope}:${attendanceMonth || monthKey}`;
      setAttendance([]); setAttendanceError('');
    }
    setStudentFinanceLoading(true);
    const load = async () => {
      const results = await Promise.allSettled([
        fetchStudentFinance(serverUrl, school.id, selectedStudent.enrollment_id, year.id, token),
        MOBILE_FEATURES.grades
          ? fetchStudentGrades(serverUrl, school.id, selectedStudent.enrollment_id, year.id, token)
          : Promise.resolve({ grades: [] as GradeItem[] }),
      ]);
      if (!alive) return;
      if (results[0].status === 'fulfilled') setStudentFinance(results[0].value);
      if (results[1].status === 'fulfilled') setGrades(results[1].value.grades);
      const failed = results.find(result => result.status === 'rejected');
      if (failed?.status === 'rejected') {
        if (failed.reason instanceof ApiError && failed.reason.status === 401) expireSession();
        else setScreenError(errorMessage(failed.reason, language));
      }
      if (alive) setStudentFinanceLoading(false);
    };
    void load();
    return () => { alive = false; };
  }, [token, serverUrl, schoolId, year?.id, selectedStudent?.enrollment_id, monthKey, retryKey]);

  useEffect(() => {
    if (!token || !school || !year || !selectedStudent || !(attendanceMonth || monthKey)) {
      setAttendance([]); setAttendanceLoading(false); setAttendanceError(''); return;
    }
    let alive = true;
    const fromMonth = attendanceMonth || monthKey;
    const scope = `${school.id}:${year.id}:${selectedStudent.enrollment_id}:${fromMonth}`;
    if (attendanceDataScope.current !== scope) { attendanceDataScope.current = scope; setAttendance([]); setAttendanceError(''); }
    const { from, to } = monthDates(fromMonth, year);
    setAttendanceLoading(true);
    const load = async () => {
      try {
        const result = await fetchStudentAttendance(serverUrl, school.id, selectedStudent.enrollment_id, year.id, from, to, token);
        if (alive) { setAttendance(result.items); setAttendanceError(''); }
      } catch (error) {
        if (!alive) return;
        if (error instanceof ApiError && error.status === 401) expireSession();
        else setAttendanceError(errorMessage(error, language));
      } finally { if (alive) setAttendanceLoading(false); }
    };
    void load();
    return () => { alive = false; };
  }, [token, serverUrl, schoolId, year?.id, selectedStudent?.enrollment_id, monthKey, attendanceMonth, retryKey]);

  const expireSession = () => {
    void SecureStore.deleteItemAsync(STORAGE_KEYS.session).catch(() => undefined);
    clearStudentScopeData();
    setToken(null); setUser(null); setSchools([]); setSchoolId('');
    setLoginError('Votre session a expiré. Connectez-vous de nouveau.');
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
      if (token && serverUrl) {
        try { await endSession(serverUrl, token); } catch { /* L’ancien jeton est abandonné sur l’appareil même hors réseau. */ }
      }
      await SecureStore.deleteItemAsync(STORAGE_KEYS.session);
      await AsyncStorage.setItem(STORAGE_KEYS.serverUrl, value);
      clearStudentScopeData();
      setServerUrl(value); setToken(null); setUser(null); setSchools([]); setSchoolId('');
      setLoginError(''); setShowSettings(false); setPortalOpen(false);
    } catch { setLoginError('Impossible d’enregistrer cette adresse sur l’appareil.'); }
  };

  const login = async () => {
    if (!serverUrl) { setShowSettings(true); return; }
    try {
      if (new URL(serverUrl).protocol !== 'https:' && !__DEV__) {
        setLoginError('Une connexion HTTPS est requise pour protéger votre compte.');
        return;
      }
    } catch {
      setLoginError('Adresse invalide. Saisissez l’adresse complète de votre école.');
      return;
    }
    setLoginBusy(true); setLoginError('');
    let issuedToken: string | null = null;
    try {
      const result = await authenticate(serverUrl, username.trim().toLowerCase(), password);
      issuedToken = result.token;
      const [profile, accessibleSchools] = await Promise.all([
        fetchCurrentUser(serverUrl, result.token),
        fetchAccessibleSchools(serverUrl, result.token),
      ]);
      if (!accessibleSchools.length) throw new Error('Aucun établissement actif n’est associé à ce compte.');
      await SecureStore.setItemAsync(STORAGE_KEYS.session, JSON.stringify({ serverUrl, token: result.token } satisfies StoredSession));
      issuedToken = null;
      setToken(result.token); setUser({ ...profile, schools: accessibleSchools }); setSchools(accessibleSchools); setSchoolId(accessibleSchools[0].id);
      setPassword(''); setTab('home'); setLoginError('');
    } catch (error) {
      if (issuedToken) {
        try { await endSession(serverUrl, issuedToken); } catch { /* Le jeton non sauvegardé expirera côté serveur. */ }
      }
      // Keep a translation key in state so an error already shown updates if
      // the user changes the app language while remaining on the login screen.
      if (error instanceof ApiError) {
        if (error.status === 401 || error.status === 422) setLoginError('Identifiant ou mot de passe incorrect.');
        else if (error.status === 0) setLoginError(error.message.includes('expiré') ? 'La connexion a expiré. Vérifiez votre réseau puis réessayez.' : 'Connexion impossible. Vérifiez le réseau et l’adresse de votre école.');
        else if (error.status === 403) setLoginError('Accès refusé. Vérifiez les autorisations de votre compte.');
        else setLoginError('Impossible de se connecter pour le moment. Réessayez.');
      } else {
        const message = errorMessage(error, language);
        setLoginError(message === 'Aucun établissement actif n’est associé à ce compte.' ? message : 'Impossible de se connecter pour le moment. Réessayez.');
      }
    }
    finally { setLoginBusy(false); }
  };

  const logout = async () => {
    if (token && serverUrl) {
      try { await endSession(serverUrl, token); } catch { /* Le jeton est abandonné localement si le réseau est indisponible. */ }
    }
    await SecureStore.deleteItemAsync(STORAGE_KEYS.session).catch(() => undefined);
    clearStudentScopeData();
    setToken(null); setUser(null); setSchools([]); setSchoolId(''); setPortalOpen(false); setMenuOpen(false); setTab('home'); setShowSettings(false);
  };

  const changePassword = async () => {
    if (!serverUrl || !token || passwordBusy) return;
    setPasswordError(''); setPasswordSuccess('');
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordError('Le nouveau mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.'); return;
    }
    if (newPassword !== passwordConfirmation) { setPasswordError('La confirmation ne correspond pas au nouveau mot de passe.'); return; }
    setPasswordBusy(true);
    try {
      await updatePassword(serverUrl, token, currentPassword, newPassword, passwordConfirmation);
      setCurrentPassword(''); setNewPassword(''); setPasswordConfirmation('');
      setPasswordSuccess('Votre mot de passe a été modifié. Les autres appareils devront se reconnecter.');
    } catch (error) { setPasswordError(errorMessage(error, language)); }
    finally { setPasswordBusy(false); }
  };

  const forgetAddress = async () => { await logout(); await AsyncStorage.removeItem(STORAGE_KEYS.serverUrl); setServerUrl(''); setUrlDraft(''); setShowSettings(true); };

  if (startupLoading) return <SafeAreaProvider><SafeAreaView style={styles.loading} edges={['top', 'bottom']}><StatusBar style="dark" /><ScreenLoadingSkeleton /></SafeAreaView></SafeAreaProvider>;

  const completeOnboarding = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.onboardingCompleted, 'true').catch(() => undefined);
    setOnboardingComplete(true);
  };
  if (!onboardingComplete) return <SafeAreaProvider><SafeAreaView style={styles.root} edges={['bottom']}><StatusBar style={darkMode ? 'light' : 'dark'} translucent backgroundColor="transparent" /><OnboardingScreen darkMode={darkMode} onDone={() => { void completeOnboarding(); }} /></SafeAreaView></SafeAreaProvider>;

  const openPayments = () => {
    setMenuOpen(false);
    setTab('students');
    setStudentQuery('');
    if (selectedStudent) {
      setStudentPage('finance');
      return;
    }
    setStudentPage(studentsResolved && studentsTotalForScope === 0 ? 'list' : 'finance');
  };

  const openStudents = () => {
    setMenuOpen(false);
    setTab('students');
    setStudentPage('list');
    setStudentQuery('');
  };

  const navigateFromMenu = (destination: 'home' | 'students' | 'school' | 'finance' | 'messages' | 'profile') => {
    setMenuOpen(false);
    setPortalOpen(false);
    if (destination === 'home') setTab('home');
    if (destination === 'students') { openStudents(); return; }
    if (destination === 'school') { setTab('school'); setSchoolPage('home'); setSchoolPageOpenedFromHome(false); }
    if (destination === 'finance') { openPayments(); return; }
    if (destination === 'messages') { setTab('school'); setSchoolPage('messages'); setSchoolPageOpenedFromHome(false); }
    if (destination === 'profile') setTab('profile');
  };

  const studentsListView = <StudentsScreen rows={studentsForScope} query={studentQuery} setQuery={setStudentQuery} loading={studentsLoading || studentsPending} moreLoading={studentsMoreLoading} canLoadMore={Boolean(studentPaginationForScope && studentPaginationForScope.current_page < studentPaginationForScope.last_page)} loadMore={loadMoreStudents} total={studentsTotalForScope} select={student => { setSelectedStudent(student); setStudentQuery(''); setStudentPage('finance'); }} hasError={Boolean(studentsLoadFailed || (studentsError && studentsDataScope === studentScope))} errorText={studentsError} darkMode={darkMode} retry={() => setRetryKey(value => value + 1)} />;

  return <SafeAreaProvider><SafeAreaView style={styles.root} edges={safeAreaEdges}>
    <StatusBar style={darkMode || headerVisible ? 'light' : 'dark'} translucent={headerVisible || loginVisible} backgroundColor={headerVisible || loginVisible ? 'transparent' : undefined} />
    {token && menuOpen && !portalOpen && !showSettings ? <MenuScreen name={user?.name || ''} schoolName={school?.name || ''} avatarUrl={user?.avatar_url} activeDestination={activeMenuDestination} unreadCount={unreadMessagesCount} darkMode={darkMode} onToggleDarkMode={toggleDarkMode} language={language} changeLanguage={setLanguage} close={() => setMenuOpen(false)} navigate={navigateFromMenu} logout={() => { void logout(); }} /> : <AppLayout
      header={token ? <AppHeader userName={user?.name ?? ''} avatarUrl={user?.avatar_url} onProfile={() => setTab('profile')} schoolName={school?.name || ''} yearName={year?.name || ''} unreadMessages={unreadMessagesCount} showActions={!showSettings} darkMode={darkMode} onMenu={() => setMenuOpen(true)} onMessages={() => navigateFromMenu('messages')} /> : null}
      navigation={token && !portalOpen && !showSettings ? <BottomNavigation activeTab={activeMenuDestination} onTabPress={navigateFromMenu} unreadMessages={unreadMessagesCount} darkMode={darkMode} /> : null}
    >

    {showSettings || !serverUrl ? <SettingsScreen draft={urlDraft} setDraft={setUrlDraft} error={loginError} save={saveServerUrl} forget={serverUrl ? forgetAddress : undefined} back={serverUrl ? () => setShowSettings(false) : undefined} />
      : !token ? <LoginScreen username={username} setUsername={setUsername} password={password} setPassword={setPassword} error={loginError} busy={loginBusy} login={login} darkMode={darkMode} />
        : portalOpen ? <View style={styles.portalWrap}><TouchableOpacity style={styles.portalBack} onPress={() => setPortalOpen(false)}><Text style={styles.portalBackText}>‹  Retour à l’application</Text></TouchableOpacity><WebView key={serverUrl} source={{ uri: serverUrl }} startInLoadingState renderLoading={() => <View style={{ flex: 1 }}><ScreenLoadingSkeleton /></View>} /> </View>
          : <>
            <View style={[styles.screenHeader, tab === 'school' && schoolPage === 'messages' && { paddingHorizontal: responsive.pageGutter }, compact && { paddingHorizontal: 12 }, (tab === 'home' || tab === 'school' && schoolPage === 'home') && { display: 'none' }]}>{tab !== 'home' && !(tab === 'school' && schoolPage === 'messages' && !schoolPageOpenedFromHome) && !(tab === 'students' && studentPage === 'list') ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language,'Retour à l’écran précédent')} style={styles.roundButton} onPress={() => { if (tab === 'school' && schoolPage !== 'home') { if (schoolPageOpenedFromHome) setTab('home'); else setSchoolPage('home'); setSchoolPageOpenedFromHome(false); } else if (tab === 'students' && studentPage === 'finance') setStudentPage('list'); else setTab('home'); }}><CampusIcon name="back" size={20} color={C.blue}/></TouchableOpacity> : null}<View style={{ flex: 1, minWidth: 0 }}><Text style={styles.pageTitle} numberOfLines={2}>{tab === 'students' ? studentPage === 'finance' ? t(language,'Dossier financier') : t(language,'Mes enfants') : tabTitle(tab, schoolPage)}</Text>{tab === 'school' && schoolPage === 'messages' ? <View style={{ width: 28, height: 3, borderRadius: 2, backgroundColor: darkMode ? '#38BDF8' : C.blue, marginTop: 4 }} /> : null}{tab === 'students' && studentPage === 'list' ? <Text style={styles.listMeta} numberOfLines={2}>{t(language,'Consultez les dossiers scolaires de vos enfants')}</Text> : tab === 'school' && schoolPage === 'messages' ? <Text style={styles.listMeta} numberOfLines={2}>{t(language,'Restez en contact avec votre établissement')}</Text> : null}</View>{tab === 'students' && studentPage === 'list' ? <View style={[styles.roundButton, { alignItems: 'center', justifyContent: 'center' }]}><CampusIcon name="children" size={22} color={darkMode ? '#60A5FA' : C.blue}/></View> : tab === 'school' && schoolPage === 'home' ? <View style={[styles.roundButton, { alignItems: 'center', justifyContent: 'center' }]}><CampusIcon name="schoolLife" size={22} color={darkMode ? '#60A5FA' : C.blue}/></View> : tab === 'school' && schoolPage === 'messages' ? <View style={[styles.roundButton, { alignItems: 'center', justifyContent: 'center' }]}><CampusIcon name="message" size={22} color={darkMode ? '#60A5FA' : C.blue}/></View> : null}</View>
            {schools.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.schoolPicker}>{schools.map(item => <TouchableOpacity key={item.id} style={[styles.schoolChip, item.id === schoolId && styles.schoolChipActive]} onPress={() => { setSchoolId(item.id); setSelectedStudent(null); setStudentQuery(''); }}><Text style={[styles.schoolChipText, item.id === schoolId && styles.schoolChipTextActive]}>{item.name}</Text></TouchableOpacity>)}</ScrollView> : null}
            {screenError && !(tab === 'students' && studentPage === 'list' && !students.length && studentsError) ? <View style={[styles.errorBanner, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}><Text style={[styles.error, { flex: 1, minWidth: 0, marginTop: 0 }]}>{screenError}</Text><TouchableOpacity accessibilityRole="button" onPress={() => setRetryKey(value => value + 1)} style={styles.secondaryButton}><Text style={styles.secondaryText}>{t(language, 'Réessayer')}</Text></TouchableOpacity><TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} onPress={() => setScreenError('')}><Text style={styles.error}>×</Text></TouchableOpacity></View> : null}
            {!year ? <View style={[styles.content, { flex: 1, paddingHorizontal: responsive.pageGutter }]}><Panel title="Année scolaire indisponible"><Text style={styles.muted}>Aucune année scolaire n’est configurée pour cet établissement.</Text></Panel></View> : <ScrollView key={`${tab}-${tab === 'school' ? schoolPage : tab === 'students' ? studentPage : 'main'}`} style={{ flex: 1 }} contentContainerStyle={[styles.content, { paddingHorizontal: responsive.pageGutter, paddingBottom: responsive.sectionGap + 40 }]} keyboardShouldPersistTaps="handled" refreshControl={tab === 'students' && studentPage === 'list' ? <RefreshControl refreshing={studentsRefreshing} onRefresh={refreshStudents} tintColor={darkMode ? '#60A5FA' : C.blue} colors={[darkMode ? '#60A5FA' : C.blue]} /> : undefined}>
              {tab === 'home' && <HomeScreen timetable={timetable} loading={schoolDataLoading} hasError={Boolean(screenError)} unreadMessages={unreadMessagesCount} canViewTransport={Boolean(school?.permissions['services.manage'])} selectedStudent={selectedStudent} students={studentsForScope} studentTotal={studentsTotalForScope} studentsLoading={studentsLoading || studentsPending} studentError={studentsLoadFailed} studentsResolved={studentsResolved} yearName={year?.name ?? ''} darkMode={darkMode} onStudentSelect={setSelectedStudent} openStudents={openStudents} openProfile={() => setTab('profile')} openPayments={openPayments} openMessages={() => { setSchoolPageOpenedFromHome(true); setTab('school'); setSchoolPage('messages'); }} openSchoolPage={page => { setSchoolPageOpenedFromHome(true); setTab('school'); setSchoolPage(page); }} />}
              {tab === 'students' && studentPage === 'finance' ? selectedStudent
                ? <StudentFinanceScreen student={selectedStudent} finance={studentFinance} loading={studentFinanceLoading} hasError={Boolean(screenError)} receiptBusy={receiptBusy} onSaveReceipt={payment => handlePaymentReceipt(payment, 'save')} onShareReceipt={payment => handlePaymentReceipt(payment, 'share')} darkMode={darkMode} students={studentsForScope} studentTotal={studentsTotalForScope} studentsLoading={studentsLoading || studentsPending} studentsError={studentsLoadFailed} yearName={year?.name ?? ''} onStudentSelect={setSelectedStudent} onViewAll={openStudents} />
                : studentsPending ? <FinanceLoadingSkeleton /> : studentsListView : null}
              {tab === 'students' && studentPage === 'list' ? studentsListView : null}
              {tab === 'school' && <SchoolScreen page={schoolPage} loading={schoolPage === 'timetable' || schoolPage === 'home' || schoolPage === 'transport' ? schoolDataLoading : schoolPage === 'messages' ? schoolDataLoading || messagesFilterLoading : schoolPage === 'attendance' ? attendanceLoading : studentFinanceLoading} hasError={schoolPage === 'attendance' ? Boolean(attendanceError) : Boolean(screenError)} errorMessage={schoolPage === 'attendance' ? attendanceError : screenError} onRetry={() => setRetryKey(value => value + 1)} setPage={setSchoolPage} openStudents={openStudents} students={studentsForScope} studentTotal={studentsTotalForScope} studentsLoading={studentsLoading || studentsPending} studentsResolved={studentsResolved} studentsError={studentsLoadFailed} canLoadMoreStudents={Boolean(studentPaginationForScope && studentPaginationForScope.current_page < studentPaginationForScope.last_page)} studentsMoreLoading={studentsMoreLoading} loadMoreStudents={loadMoreStudents} onStudentSelect={setSelectedStudent} timetable={timetable} messages={messages} unreadMessagesCount={unreadMessagesCount} messageCanLoadMore={Boolean(messagePagination && messagePagination.current_page < messagePagination.last_page)} messagesMoreLoading={messagesMoreLoading} loadMoreMessages={loadMoreMessages} attendance={attendance} grades={grades} transport={transportRows} selectedStudent={selectedStudent} canViewTransport={Boolean(school?.permissions['services.manage'])} month={attendanceMonth || monthKey} onMonthChange={setAttendanceMonth} yearName={year?.name ?? ''} yearStartsOn={year?.starts_on ?? ''} yearEndsOn={year?.ends_on ?? ''} schoolName={school?.name ?? ''} darkMode={darkMode} messagesError={messagesError} messagesRefreshing={messagesRefreshing} refreshMessages={refreshMessages} retryMessages={refreshMessages} messagesFilter={messagesFilter} changeMessagesFilter={changeMessagesFilter} />}
                            {tab === 'profile' && user && <ProfileScreen user={user} schoolName={school?.name ?? ''} darkMode={darkMode} currentPassword={currentPassword} setCurrentPassword={setCurrentPassword} newPassword={newPassword} setNewPassword={setNewPassword} confirmation={passwordConfirmation} setConfirmation={setPasswordConfirmation} busy={passwordBusy} error={passwordError} success={passwordSuccess} savePassword={changePassword} logout={logout} />}
            </ScrollView>}
          </>}
    </AppLayout>}
  </SafeAreaView></SafeAreaProvider>;
}




