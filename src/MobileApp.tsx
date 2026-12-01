import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, AppState, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { ApiError, apiRequest } from './api';
import type { ApiSchool, ApiStudent } from './api';
import { C, styles } from './theme';
import { currentSchoolMonth, errorMessage, monthDates, reportDates, tabGlyph, tabLabel, tabTitle } from './utils';
import type { AttendanceItem, Dashboard, FinanceReport, GradeItem, LoginResult, MessageItem, Pagination, SchoolPage, StudentFinance, Tab, TimetableItem, TransportItem, UserProfile } from './types';
import { SettingsScreen, LoginScreen } from './screens/AuthenticationScreen';
import { HomeScreen } from './screens/HomeScreen';
import { StudentsScreen } from './screens/StudentsScreen';
import { SchoolScreen } from './screens/SchoolScreen';
import { FinanceScreen } from './screens/FinanceScreen';
import { ReportsScreen } from './screens/ReportsScreen';
import { Panel } from './components/Shared';
import { StudentFinanceScreen } from './screens/StudentFinanceScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { createAndShareReceiptPdf, saveReceiptPdf } from './services/receiptPdf';
import * as SecureStore from 'expo-secure-store';
import * as Notifications from 'expo-notifications';

const STORAGE_KEY = 'manahij.webAppUrl';
const SESSION_KEY = 'manahij.session.v1';
type StoredSession = { serverUrl: string; token: string };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function MobileApp() {
  const { width } = useWindowDimensions();
  const compact = width < 390;
  const [serverUrl, setServerUrl] = useState('');
  const [urlDraft, setUrlDraft] = useState('');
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
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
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
  const [report, setReport] = useState<FinanceReport | null>(null);
  const [reportRange, setReportRange] = useState<'week' | 'month' | 'year'>('month');
  const [reportLoading, setReportLoading] = useState(false);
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
        savedUrl = url ?? '';
        if (savedUrl) { setServerUrl(savedUrl); setUrlDraft(savedUrl); }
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
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      const destinationSchoolId = typeof data.schoolId === 'string' ? data.schoolId : '';
      if (destinationSchoolId && schools.some(item => item.id === destinationSchoolId)) setSchoolId(destinationSchoolId);
      setPortalOpen(false);
      setTab('school');
      setSchoolPage('messages');
    });
    return () => subscription.remove();
  }, [schools]);

  useEffect(() => {
    if (!token || !school || !year) return;
    let alive = true;
    setMessages([]);
    setMessagePagination(null);
    setScreenError('');
    const query = `?year=${encodeURIComponent(year.id)}`;
    const load = async () => {
      const [homeResult, timetableResult, messagesResult] = await Promise.allSettled([
        apiRequest<Dashboard>(serverUrl, `/schools/${school.id}/dashboard${query}`, token),
        apiRequest<{ items: TimetableItem[] }>(serverUrl, `/schools/${school.id}/timetable${query}`, token),
        apiRequest<{ items: MessageItem[]; pagination: Pagination; unread_count: number }>(serverUrl, `/schools/${school.id}/messages?page=1`, token),
      ]);
      if (!alive) return;
      if (homeResult.status === 'fulfilled') setDashboard(homeResult.value);
      if (timetableResult.status === 'fulfilled') setTimetable(timetableResult.value.items);
      if (messagesResult.status === 'fulfilled') { setMessages(messagesResult.value.items); setMessagePagination(messagesResult.value.pagination); setUnreadMessagesCount(messagesResult.value.unread_count); }
      const failed = [homeResult, timetableResult, messagesResult].find(result => result.status === 'rejected');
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
    if (!token || !school || !year) return;
    let alive = true;
    const { from, to } = reportDates(reportRange, year);
    setReportLoading(true);
    const params = new URLSearchParams({ year: year.id, from, to });
    apiRequest<FinanceReport>(serverUrl, `/schools/${school.id}/finance/reports?${params.toString()}`, token)
      .then(value => { if (alive) setReport(value); })
      .catch(error => {
        if (!alive) return;
        if (error instanceof ApiError && error.status === 401) expireSession();
        else if (error instanceof ApiError && error.status !== 403) setScreenError(errorMessage(error));
      })
      .finally(() => { if (alive) setReportLoading(false); });
    return () => { alive = false; };
  }, [token, serverUrl, schoolId, year?.id, reportRange]);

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
      const result = await apiRequest<LoginResult>(serverUrl, '/auth/login', null, { method: 'POST', body: JSON.stringify({ username: username.trim(), password, device_name: 'Manahij mobile' }) });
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
    {token ? <View style={[styles.topbar, compact && { paddingHorizontal: 10, gap: 7 }]}>
      <View style={styles.logo}><Text style={styles.logoText}>M</Text></View>
      <View style={{ flex: 1 }}><Text style={styles.brand}>Manahij</Text><Text style={styles.brandSub}>ESPACE ÉDUCATION</Text></View>
      {!showSettings && !portalOpen ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Ouvrir les messages, ${unreadMessagesCount} non lus`} style={styles.topAction} onPress={() => { setTab('school'); setSchoolPage('messages'); }}><Text style={styles.topActionText}>{compact ? `✉${unreadMessagesCount ? ` ${unreadMessagesCount}` : ''}` : `✉ ${unreadMessagesCount ? `Messages · ${unreadMessagesCount}` : 'Messages'}`}</Text></TouchableOpacity> : null}
      {!showSettings && !portalOpen ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Ouvrir le portail web" style={styles.topAction} onPress={() => setPortalOpen(true)}><Text style={styles.topActionText}>{compact ? '↗' : 'Portail ↗'}</Text></TouchableOpacity> : null}
      {!showSettings && !portalOpen ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Ouvrir mon profil" style={styles.topAction} onPress={() => { setTab('profile'); setPasswordError(''); setPasswordSuccess(''); }}><Text style={styles.topActionText}>{compact ? '♙' : 'Mon profil'}</Text></TouchableOpacity> : null}
      {serverUrl ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Paramètres" style={styles.roundButton} onPress={() => { setUrlDraft(serverUrl); setShowSettings(true); }}><Text style={styles.roundIcon}>⚙</Text></TouchableOpacity> : null}
    </View> : null}

    {showSettings || !serverUrl ? <SettingsScreen draft={urlDraft} setDraft={setUrlDraft} error={loginError} save={saveServerUrl} forget={serverUrl ? forgetAddress : undefined} back={serverUrl ? () => setShowSettings(false) : undefined} />
      : !token ? <LoginScreen url={serverUrl} username={username} setUsername={setUsername} password={password} setPassword={setPassword} error={loginError} busy={loginBusy} login={login} />
        : portalOpen ? <View style={styles.portalWrap}><TouchableOpacity style={styles.portalBack} onPress={() => setPortalOpen(false)}><Text style={styles.portalBackText}>‹  Retour à l’application</Text></TouchableOpacity><WebView key={serverUrl} source={{ uri: serverUrl }} startInLoadingState renderLoading={() => <View style={styles.loading}><ActivityIndicator color={C.green} /></View>} /> </View>
          : <>
            <View style={[styles.screenHeader, compact && { paddingHorizontal: 12 }]}>{tab === 'school' && schoolPage !== 'home' ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Retour aux rubriques scolaires" style={styles.roundButton} onPress={() => setSchoolPage('home')}><Text style={styles.roundIcon}>‹</Text></TouchableOpacity> : null}{tab === 'students' && studentPage === 'finance' ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Retour à la liste des élèves" style={styles.roundButton} onPress={() => setStudentPage('list')}><Text style={styles.roundIcon}>‹</Text></TouchableOpacity> : null}<View style={{ flex: 1, minWidth: 0 }}><Text style={styles.eyebrow} numberOfLines={1}>{school?.city || 'ESPACE DE GESTION'}</Text><Text style={styles.pageTitle} numberOfLines={2}>{tab === 'students' && studentPage === 'finance' ? 'Dossier financier' : tabTitle(tab, schoolPage)}</Text></View>{school ? <View style={[styles.yearBadge, { maxWidth: compact ? 112 : 170 }]}><Text style={styles.schoolName} numberOfLines={2}>{school.name}</Text><Text style={styles.yearText}>{year?.name ?? 'Année non définie'}</Text></View> : null}</View>
            {schools.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.schoolPicker}>{schools.map(item => <TouchableOpacity key={item.id} style={[styles.schoolChip, item.id === schoolId && styles.schoolChipActive]} onPress={() => { setSchoolId(item.id); setSelectedStudent(null); }}><Text style={[styles.schoolChipText, item.id === schoolId && styles.schoolChipTextActive]}>{item.name}</Text></TouchableOpacity>)}</ScrollView> : null}
            {screenError ? <TouchableOpacity style={styles.errorBanner} onPress={() => setScreenError('')}><Text style={styles.error}>{screenError}  ×</Text></TouchableOpacity> : null}
            {!year ? <View style={styles.content}><Panel title="Année scolaire indisponible"><Text style={styles.muted}>Aucune année scolaire n’est configurée pour cet établissement.</Text></Panel></View> : <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {tab === 'home' && <HomeScreen userName={user?.name ?? ''} dashboard={dashboard} openTab={setTab} />}
              {tab === 'students' && (studentPage === 'finance' && selectedStudent
                ? <StudentFinanceScreen student={selectedStudent} finance={studentFinance} receiptBusy={receiptBusy} onSaveReceipt={payment => handlePaymentReceipt(payment, 'save')} onShareReceipt={payment => handlePaymentReceipt(payment, 'share')} />
                : <StudentsScreen rows={students} query={studentQuery} setQuery={setStudentQuery} loading={studentsLoading} moreLoading={studentsMoreLoading} canLoadMore={Boolean(studentPagination && studentPagination.current_page < studentPagination.last_page)} loadMore={loadMoreStudents} total={studentPagination?.total ?? 0} selected={selectedStudent?.enrollment_id ?? ''} select={student => { setSelectedStudent(student); setStudentPage('list'); }} openFinance={() => setStudentPage('finance')} finance={studentFinance} />)}
              {tab === 'school' && <SchoolScreen page={schoolPage} setPage={setSchoolPage} openStudents={() => setTab('students')} timetable={timetable} messages={messages} unreadMessagesCount={unreadMessagesCount} messageCanLoadMore={Boolean(messagePagination && messagePagination.current_page < messagePagination.last_page)} messagesMoreLoading={messagesMoreLoading} loadMoreMessages={loadMoreMessages} attendance={attendance} grades={grades} transport={transportRows} selectedStudent={selectedStudent} canViewTransport={Boolean(school?.permissions['services.manage'])} month={monthKey} />}
              {tab === 'finance' && <FinanceScreen report={report} loading={reportLoading} />}
              {tab === 'reports' && <ReportsScreen report={report} loading={reportLoading} range={reportRange} setRange={setReportRange} />}
              {tab === 'profile' && user && <ProfileScreen user={user} schoolName={school?.name ?? ''} currentPassword={currentPassword} setCurrentPassword={setCurrentPassword} newPassword={newPassword} setNewPassword={setNewPassword} confirmation={passwordConfirmation} setConfirmation={setPasswordConfirmation} busy={passwordBusy} error={passwordError} success={passwordSuccess} savePassword={changePassword} logout={logout} />}
            </ScrollView>}
            <View style={[styles.bottomNav, compact && { paddingHorizontal: 1 }]}>{(['home', 'students', 'school', 'finance', 'reports'] as Tab[]).map(item => <TouchableOpacity key={item} accessibilityRole="tab" accessibilityState={{ selected: tab === item }} style={styles.navItem} onPress={() => { setTab(item); if (item === 'school') setSchoolPage('home'); if (item === 'students') setStudentPage('list'); }}><Text style={[styles.navGlyph, tab === item && styles.navGlyphActive]}>{tabGlyph(item)}</Text><Text style={[styles.navLabel, compact && { fontSize: 9 }, tab === item && styles.navLabelActive]} numberOfLines={1}>{tabLabel(item)}</Text></TouchableOpacity>)}</View>
          </>}
  </SafeAreaView></SafeAreaProvider>;
}
