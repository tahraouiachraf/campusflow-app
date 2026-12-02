import AsyncStorage from '@react-native-async-storage/async-storage';
import { isRunningInExpoGo } from 'expo';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, AppState, Image, Modal, ScrollView, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { LanguageProvider, Text, t, useLanguage } from './i18n';
import { CampusIcon } from './components/CampusIcon';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { ApiError, apiRequest } from './api';
import type { ApiSchool, ApiStudent } from './api';
import { C, styles } from './theme';
import { currentSchoolMonth, errorMessage, monthDates, tabLabel, tabTitle } from './utils';
import type { AttendanceItem, GradeItem, LoginResult, MessageItem, Pagination, SchoolPage, StudentFinance, Tab, TimetableItem, TransportItem, UserProfile } from './types';
import { SettingsScreen, LoginScreen } from './screens/AuthenticationScreen';
import { HomeScreen } from './screens/HomeScreen';
import { StudentsScreen } from './screens/StudentsScreen';
import { SchoolScreen } from './screens/SchoolScreen';
import { Panel } from './components/Shared';
import { StudentFinanceScreen } from './screens/StudentFinanceScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { createAndShareReceiptPdf, saveReceiptPdf } from './services/receiptPdf';
import * as SecureStore from 'expo-secure-store';

const DEFAULT_SERVER_URL = 'https://schools.matli.ma';
const STORAGE_KEY = 'manahij.webAppUrl';
const SESSION_KEY = 'manahij.session.v1';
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



export default function MobileApp() { return <LanguageProvider><MobileAppShell /></LanguageProvider>; }

function MobileAppShell() {
  const language = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const { width } = useWindowDimensions();
  const compact = width < 430;
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [urlDraft, setUrlDraft] = useState(DEFAULT_SERVER_URL);
  const [showSettings, setShowSettings] = useState(false);
  const [startupLoading, setStartupLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<LoginResult['user'] | null>(null);
  const [schools, setSchools] = useState<ApiSchool[]>([]);
  const [schoolId, setSchoolId] = useState('');
  const [tab, setTab] = useState<Tab>('home');
  const [schoolPage, setSchoolPage] = useState<SchoolPage>('home');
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
  const [students, setStudents] = useState<ApiStudent[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsMoreLoading, setStudentsMoreLoading] = useState(false);
  const [studentPagination, setStudentPagination] = useState<Pagination | null>(null);
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<ApiStudent | null>(null);
  const [studentPage, setStudentPage] = useState<'list' | 'finance'>('list');
  const [studentFinance, setStudentFinance] = useState<StudentFinance | null>(null);
  const [receiptBusy, setReceiptBusy] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<AttendanceItem[]>([]);
  const [grades, setGrades] = useState<GradeItem[]>([]);
  const [timetable, setTimetable] = useState<TimetableItem[]>([]);
  const [transportRows, setTransportRows] = useState<TransportItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [messagesMoreLoading, setMessagesMoreLoading] = useState(false);
  const [messagePagination, setMessagePagination] = useState<Pagination | null>(null);
  const [portalOpen, setPortalOpen] = useState(false);
  const seenUnreadMessages = React.useRef(new Map<string, Set<string>>());

  const school = schools.find(item => item.id === schoolId) ?? null;
  const year = school?.current_year ?? null;
  const monthKey = useMemo(() => currentSchoolMonth(year), [year?.id, year?.starts_on, year?.ends_on]);

  useEffect(() => {
    let alive = true;
    const restoreSession = async () => {
      let savedUrl = '';
      try {
        const [url, stored] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          SecureStore.getItemAsync(SESSION_KEY),
        ]);
        if (!alive) return;
        savedUrl = url?.trim() || DEFAULT_SERVER_URL;
        if (!url?.trim()) await AsyncStorage.setItem(STORAGE_KEY, savedUrl);
        setServerUrl(savedUrl); setUrlDraft(savedUrl);
        if (stored) {
          let session: StoredSession | null = null;
          try { session = JSON.parse(stored) as StoredSession; } catch { await SecureStore.deleteItemAsync(SESSION_KEY); }
          if (session && (!session.serverUrl || !session.token || session.serverUrl !== savedUrl)) {
            await SecureStore.deleteItemAsync(SESSION_KEY);
            session = null;
          }
          if (session) {
            try {
              const [profile, accessibleSchools] = await Promise.all([
                apiRequest<UserProfile>(savedUrl, '/me', session.token),
                apiRequest<ApiSchool[]>(savedUrl, '/schools', session.token),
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
                await SecureStore.deleteItemAsync(SESSION_KEY);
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
        const result = await apiRequest<{ unread_count: number; items: MessageItem[] }>(
          serverUrl,
          `/schools/${school.id}/messages?unread=1&page=1`,
          token,
        );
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
    setMessages([]);
    setMessagePagination(null);
    setScreenError('');
    const query = `?year=${encodeURIComponent(year.id)}`;
    const load = async () => {
      const [timetableResult, messagesResult] = await Promise.allSettled([
        apiRequest<{ items: TimetableItem[] }>(serverUrl, `/schools/${school.id}/timetable${query}`, token),
        apiRequest<{ items: MessageItem[]; pagination: Pagination; unread_count: number }>(serverUrl, `/schools/${school.id}/messages?page=1`, token),
      ]);
      if (!alive) return;
      if (timetableResult.status === 'fulfilled') setTimetable(timetableResult.value.items);
      if (messagesResult.status === 'fulfilled') { setMessages(messagesResult.value.items); setMessagePagination(messagesResult.value.pagination); setUnreadMessagesCount(messagesResult.value.unread_count); }
      const failed = [timetableResult, messagesResult].find(result => result.status === 'rejected');
      if (failed?.status === 'rejected') {
        if (failed.reason instanceof ApiError && failed.reason.status === 401) expireSession();
        else setScreenError(errorMessage(failed.reason));
      }
      if (school.permissions['services.manage'] && monthKey) {
        try {
          const result = await apiRequest<{ items: TransportItem[] }>(serverUrl, `/schools/${school.id}/transport/students?year=${encodeURIComponent(year.id)}&month=${encodeURIComponent(monthKey)}`, token);
          if (alive) setTransportRows(result.items);
        } catch (error) {
          if (alive && error instanceof ApiError && error.status === 401) expireSession();
        }
      } else setTransportRows([]);
    };
    void load();
    return () => { alive = false; };
  }, [token, serverUrl, schoolId, year?.id, monthKey]);

  useEffect(() => {
    if (!token || !school || !year) return;
    let alive = true;
    setStudents([]);
    setStudentPagination(null);
    const timer = setTimeout(async () => {
      setStudentsLoading(true);
      try {
        const params = new URLSearchParams({ year: year.id, page: '1' });
        if (studentQuery.trim()) params.set('q', studentQuery.trim());
        const result = await apiRequest<{ items: ApiStudent[]; pagination: Pagination }>(serverUrl, `/schools/${school.id}/students?${params.toString()}`, token);
        if (alive) { setStudents(result.items); setStudentPagination(result.pagination); }
      } catch (error) {
        if (alive) {
          if (error instanceof ApiError && error.status === 401) expireSession();
          else setScreenError(errorMessage(error));
        }
      } finally { if (alive) setStudentsLoading(false); }
    }, 250);
    return () => { alive = false; clearTimeout(timer); };
  }, [token, serverUrl, schoolId, year?.id, studentQuery]);

  const loadMoreStudents = async () => {
    if (!token || !school || !year || !studentPagination || studentsMoreLoading || studentPagination.current_page >= studentPagination.last_page) return;
    setStudentsMoreLoading(true);
    try {
      const params = new URLSearchParams({ year: year.id, page: String(studentPagination.current_page + 1) });
      if (studentQuery.trim()) params.set('q', studentQuery.trim());
      const result = await apiRequest<{ items: ApiStudent[]; pagination: Pagination }>(serverUrl, `/schools/${school.id}/students?${params}`, token);
      setStudents(current => [...current, ...result.items.filter(item => !current.some(existing => existing.enrollment_id === item.enrollment_id))]);
      setStudentPagination(result.pagination);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setScreenError(errorMessage(error));
    } finally { setStudentsMoreLoading(false); }
  };

  const loadMoreMessages = async () => {
    if (!token || !school || !messagePagination || messagesMoreLoading || messagePagination.current_page >= messagePagination.last_page) return;
    setMessagesMoreLoading(true);
    try {
      const result = await apiRequest<{ items: MessageItem[]; pagination: Pagination }>(serverUrl, `/schools/${school.id}/messages?page=${messagePagination.current_page + 1}`, token);
      setMessages(current => [...current, ...result.items.filter(item => !current.some(existing => existing.id === item.id))]);
      setMessagePagination(result.pagination);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expireSession();
      else setScreenError(errorMessage(error));
    } finally { setMessagesMoreLoading(false); }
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
      Alert.alert('Reçu PDF indisponible', errorMessage(error));
    } finally { setReceiptBusy(null); }
  };



  useEffect(() => {
    if (!token || !school || !year || !selectedStudent) {
      setStudentFinance(null); setAttendance([]); setGrades([]); return;
    }
    let alive = true;
    const query = `?year=${encodeURIComponent(year.id)}`;
    const { from, to } = monthDates(monthKey, year);
    const base = `/schools/${school.id}/students/${selectedStudent.enrollment_id}`;
    const load = async () => {
      const results = await Promise.allSettled([
        apiRequest<StudentFinance>(serverUrl, `${base}/finance${query}`, token),
        apiRequest<{ items: AttendanceItem[] }>(serverUrl, `${base}/attendance${query}&from=${from}&to=${to}`, token),
        apiRequest<{ grades: GradeItem[] }>(serverUrl, `${base}/learning${query}`, token),
      ]);
      if (!alive) return;
      if (results[0].status === 'fulfilled') setStudentFinance(results[0].value);
      if (results[1].status === 'fulfilled') setAttendance(results[1].value.items);
      if (results[2].status === 'fulfilled') setGrades(results[2].value.grades);
      const failed = results.find(result => result.status === 'rejected');
      if (failed?.status === 'rejected' && failed.reason instanceof ApiError && failed.reason.status === 401) expireSession();
    };
    void load();
    return () => { alive = false; };
  }, [token, serverUrl, schoolId, year?.id, selectedStudent?.enrollment_id, monthKey]);

  const expireSession = () => {
    void SecureStore.deleteItemAsync(SESSION_KEY).catch(() => undefined);
    setToken(null); setUser(null); setSchools([]); setSchoolId(''); setSelectedStudent(null);
    setLoginError('Votre session a expiré. Connectez-vous de nouveau.');
  };

  const saveServerUrl = async () => {
    const value = urlDraft.trim().replace(/\/$/, '');
    let parsed: URL;
    try { parsed = new URL(value); }
    catch { setLoginError('Saisissez l’adresse complète de votre école.'); return; }
    if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) {
      setLoginError('Adresse invalide. Utilisez une adresse http:// ou https:// sans identifiant intégré.'); return;
    }
    try {
      if (token && serverUrl) {
        try { await apiRequest(serverUrl, '/auth/logout', token, { method: 'POST' }); } catch { /* L’ancien jeton est abandonné sur l’appareil même hors réseau. */ }
      }
      await SecureStore.deleteItemAsync(SESSION_KEY);
      await AsyncStorage.setItem(STORAGE_KEY, value);
      setServerUrl(value); setToken(null); setUser(null); setSchools([]); setSchoolId('');
      setLoginError(''); setShowSettings(false); setPortalOpen(false);
    } catch { setLoginError('Impossible d’enregistrer cette adresse sur l’appareil.'); }
  };

  const login = async () => {
    if (!serverUrl) { setShowSettings(true); return; }
    setLoginBusy(true); setLoginError('');
    let issuedToken: string | null = null;
    try {
      const result = await apiRequest<LoginResult>(serverUrl, '/auth/login', null, { method: 'POST', body: JSON.stringify({ username: username.trim().toLowerCase(), password, device_name: 'CampusFlow mobile' }) });
      issuedToken = result.token;
      const [profile, accessibleSchools] = await Promise.all([
        apiRequest<UserProfile>(serverUrl, '/me', result.token),
        apiRequest<ApiSchool[]>(serverUrl, '/schools', result.token),
      ]);
      if (!accessibleSchools.length) throw new Error('Aucun établissement actif n’est associé à ce compte.');
      await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify({ serverUrl, token: result.token } satisfies StoredSession));
      issuedToken = null;
      setToken(result.token); setUser({ ...profile, schools: accessibleSchools }); setSchools(accessibleSchools); setSchoolId(accessibleSchools[0].id);
      setPassword(''); setTab('home'); setLoginError('');
    } catch (error) {
      if (issuedToken) {
        try { await apiRequest(serverUrl, '/auth/logout', issuedToken, { method: 'POST' }); } catch { /* Le jeton non sauvegardé expirera côté serveur. */ }
      }
      setLoginError(errorMessage(error));
    }
    finally { setLoginBusy(false); }
  };

  const logout = async () => {
    if (token && serverUrl) {
      try { await apiRequest(serverUrl, '/auth/logout', token, { method: 'POST' }); } catch { /* Le jeton est abandonné localement si le réseau est indisponible. */ }
    }
    await SecureStore.deleteItemAsync(SESSION_KEY).catch(() => undefined);
    setToken(null); setUser(null); setSchools([]); setSchoolId(''); setSelectedStudent(null); setStudentQuery(''); setPortalOpen(false); setTab('home'); setShowSettings(false);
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
      await apiRequest(serverUrl, '/auth/password', token, { method: 'POST', body: JSON.stringify({ current_password: currentPassword, password: newPassword, password_confirmation: passwordConfirmation }) });
      setCurrentPassword(''); setNewPassword(''); setPasswordConfirmation('');
      setPasswordSuccess('Votre mot de passe a été modifié. Les autres appareils devront se reconnecter.');
    } catch (error) { setPasswordError(errorMessage(error)); }
    finally { setPasswordBusy(false); }
  };

  const forgetAddress = async () => { await logout(); await AsyncStorage.removeItem(STORAGE_KEY); setServerUrl(''); setUrlDraft(''); setShowSettings(true); };

  if (startupLoading) return <SafeAreaProvider><SafeAreaView style={styles.loading} edges={['top', 'bottom']}><ActivityIndicator color={C.green} /></SafeAreaView></SafeAreaProvider>;

  return <SafeAreaProvider><SafeAreaView style={styles.root} edges={['top', 'bottom']}>
    <StatusBar style="dark" />
    {token ? <View style={[styles.topbar, tab === 'home' && styles.homeTopbar, compact && { paddingHorizontal: 14 }]}>
      {tab === 'home' ? <View style={[styles.logo, styles.homeHeaderAvatar]}><Text style={styles.homeHeaderAvatarText}>{(user?.name || 'CF').split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}</Text></View> : <Image source={require('../assets/campusflow-icon.png')} style={styles.topbarLogo} resizeMode='contain' accessibilityLabel='CampusFlow' />}
      <View style={{ flex: 1, minWidth: 0 }}><Text style={[styles.brand, tab === 'home' && styles.homeBrand]} numberOfLines={1}>{tab === 'home' ? `${language === 'fr' ? 'Bonjour,' : 'Hello,'} ${(user?.name || '').split(/\s+/)[0] || ''} 👋` : 'CampusFlow'}</Text><Text style={[styles.brandSub, tab === 'home' && styles.homeBrandSub]} numberOfLines={1}>{tab === 'home' ? school?.name || t(language, 'Espace famille') : t(language, 'ESPACE FAMILLE')}</Text></View>
      {!showSettings ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Ouvrir le menu')} style={[styles.menuButton, tab === 'home' && styles.homeMenuButton]} onPress={() => setMenuOpen(true)}>
        <CampusIcon name="menu" size={24} color={tab === 'home' ? C.white : C.dark} />
        {unreadMessagesCount > 0 ? <View style={styles.menuBadge}><Text style={styles.menuBadgeText}>{unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}</Text></View> : null}
      </TouchableOpacity> : null}
    </View> : null}

    <Modal visible={menuOpen && Boolean(token)} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
      <View style={styles.menuOverlay}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Fermer le menu')} style={styles.menuScrim} onPress={() => setMenuOpen(false)} />
        <View style={styles.menuCard}><ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.menuHeader}><View style={styles.menuAvatar}><Text style={styles.menuAvatarText}>{(user?.name || 'CF').split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase()}</Text></View><View style={{flex:1,minWidth:0}}><Text style={styles.menuName} numberOfLines={1}>{user?.name || ''}</Text><Text style={styles.menuCaption} numberOfLines={1}>{school?.name || t(language,'Espace famille')}</Text></View><TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language,'Fermer')} onPress={()=>setMenuOpen(false)} style={styles.menuClose}><CampusIcon name="close" size={21} color={C.muted}/></TouchableOpacity></View>
          <TouchableOpacity style={[styles.menuRow,styles.menuLogout]} onPress={()=>{setMenuOpen(false);void logout();}}><CampusIcon name="logout" size={21} color={C.danger}/><Text style={[styles.menuRowText,{color:C.danger}]}>{t(language,'Se déconnecter')}</Text></TouchableOpacity>
          </ScrollView></View>
      </View>
    </Modal>

    {showSettings || !serverUrl ? <SettingsScreen draft={urlDraft} setDraft={setUrlDraft} error={loginError} save={saveServerUrl} forget={serverUrl ? forgetAddress : undefined} back={serverUrl ? () => setShowSettings(false) : undefined} />
      : !token ? <LoginScreen username={username} setUsername={setUsername} password={password} setPassword={setPassword} error={loginError} busy={loginBusy} login={login} />
        : portalOpen ? <View style={styles.portalWrap}><TouchableOpacity style={styles.portalBack} onPress={() => setPortalOpen(false)}><Text style={styles.portalBackText}>‹  Retour à l’application</Text></TouchableOpacity><WebView key={serverUrl} source={{ uri: serverUrl }} startInLoadingState renderLoading={() => <View style={styles.loading}><ActivityIndicator color={C.green} /></View>} /> </View>
          : <>
            <View style={[styles.screenHeader, compact && { paddingHorizontal: 12 }, tab === 'home' && { display: 'none' }]}>{tab === 'school' && schoolPage !== 'home' ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language,'Retour aux rubriques scolaires')} style={styles.roundButton} onPress={() => setSchoolPage('home')}><CampusIcon name="back" size={20} color={C.green}/></TouchableOpacity> : null}{tab === 'students' && studentPage === 'finance' ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language,'Retour à la liste des élèves')} style={styles.roundButton} onPress={() => setStudentPage('list')}><Text style={styles.roundIcon}>‹</Text></TouchableOpacity> : null}<View style={{ flex: 1, minWidth: 0 }}><Text style={styles.pageTitle} numberOfLines={2}>{tab === 'students' && studentPage === 'finance' ? t(language,'Dossier financier') : tabTitle(tab, schoolPage)}</Text><Text style={styles.screenMeta} numberOfLines={1}>{[school?.name, year?.name].filter(Boolean).join(' · ') || t(language,'ESPACE DE GESTION')}</Text></View></View>
            {schools.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.schoolPicker}>{schools.map(item => <TouchableOpacity key={item.id} style={[styles.schoolChip, item.id === schoolId && styles.schoolChipActive]} onPress={() => { setSchoolId(item.id); setSelectedStudent(null); }}><Text style={[styles.schoolChipText, item.id === schoolId && styles.schoolChipTextActive]}>{item.name}</Text></TouchableOpacity>)}</ScrollView> : null}
            {screenError ? <TouchableOpacity style={styles.errorBanner} onPress={() => setScreenError('')}><Text style={styles.error}>{screenError}  ×</Text></TouchableOpacity> : null}
            {!year ? <View style={styles.content}><Panel title="Année scolaire indisponible"><Text style={styles.muted}>Aucune année scolaire n’est configurée pour cet établissement.</Text></Panel></View> : <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {tab === 'home' && <HomeScreen academicYear={year?.name ?? undefined} openTab={setTab} openMessages={() => { setTab('school'); setSchoolPage('messages'); }} />}
              {tab === 'students' && (studentPage === 'finance' && selectedStudent
                ? <StudentFinanceScreen student={selectedStudent} finance={studentFinance} receiptBusy={receiptBusy} onSaveReceipt={payment => handlePaymentReceipt(payment, 'save')} onShareReceipt={payment => handlePaymentReceipt(payment, 'share')} />
                : <StudentsScreen rows={students} query={studentQuery} setQuery={setStudentQuery} loading={studentsLoading} moreLoading={studentsMoreLoading} canLoadMore={Boolean(studentPagination && studentPagination.current_page < studentPagination.last_page)} loadMore={loadMoreStudents} total={studentPagination?.total ?? 0} selected={selectedStudent?.enrollment_id ?? ''} select={student => { setSelectedStudent(student); setStudentPage('list'); }} openFinance={() => setStudentPage('finance')} finance={studentFinance} />)}
              {tab === 'school' && <SchoolScreen page={schoolPage} setPage={setSchoolPage} openStudents={() => setTab('students')} timetable={timetable} messages={messages} unreadMessagesCount={unreadMessagesCount} messageCanLoadMore={Boolean(messagePagination && messagePagination.current_page < messagePagination.last_page)} messagesMoreLoading={messagesMoreLoading} loadMoreMessages={loadMoreMessages} attendance={attendance} grades={grades} transport={transportRows} selectedStudent={selectedStudent} canViewTransport={Boolean(school?.permissions['services.manage'])} month={monthKey} />}
                            {tab === 'profile' && user && <ProfileScreen user={user} schoolName={school?.name ?? ''} currentPassword={currentPassword} setCurrentPassword={setCurrentPassword} newPassword={newPassword} setNewPassword={setNewPassword} confirmation={passwordConfirmation} setConfirmation={setPasswordConfirmation} busy={passwordBusy} error={passwordError} success={passwordSuccess} savePassword={changePassword} logout={logout} />}
            </ScrollView>}
            <View style={styles.bottomNav}>{(['home', 'students', 'school', 'profile'] as Tab[]).map(item => {
              const icon = item === 'home' ? 'home' : item === 'students' ? 'children' : item === 'school' ? 'school' : 'profile';
              return <TouchableOpacity key={item} accessibilityRole="tab" accessibilityState={{ selected: tab === item }} style={styles.navItem} onPress={() => { setTab(item); setMenuOpen(false); if (item === 'school') setSchoolPage('home'); if (item === 'students') setStudentPage('list'); }}><View style={[styles.navIconWrap, tab === item && styles.navIconWrapActive]}><CampusIcon name={icon} size={22} color={tab === item ? C.blue : '#8290A4'} /></View><Text style={[styles.navLabel, tab === item && styles.navLabelActive]} numberOfLines={1}>{tabLabel(item)}</Text></TouchableOpacity>;
            })}</View>
          </>}
  </SafeAreaView></SafeAreaProvider>;
}
