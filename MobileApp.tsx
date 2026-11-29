import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { ApiError, ApiSchool, ApiStudent, apiRequest, localDate, money } from './api';

const STORAGE_KEY = 'manahij.webAppUrl';
type Tab = 'home' | 'students' | 'school' | 'finance' | 'reports' | 'portal';
type LoginResult = { token: string; expires_at: string; user: { id: string; name: string; username: string; schools: ApiSchool[] } };
type UserProfile = { id: string; name: string; username: string };
type Dashboard = { school: { id: string; name: string }; academic_year: { id: string; name: string }; students?: { active: number; classes: number }; finance?: { received_cents: number; spent_cents: number; net_cents: number } };
type FinanceReport = { received_cents: number; spent_cents: number; net_cents: number; methods: { key: string; label: string; income_cents: number; expense_cents: number; net_cents: number }[]; receipts: { items: { number: string; paid_on: string; amount_cents: number; method: string; student: string }[] }; cancelled_receipts: { number: string; paid_on: string; amount_cents: number; reason: string; student: string }[] };
type TimetableItem = { id: string; weekday: number; starts_at: string; ends_at: string; classroom: { name: string }; subject: string | null; room: string | null; teacher: string | null };
type AttendanceItem = { date: string; slot: string; status: string; reason: string | null; justified: boolean };
type GradeItem = { id: string; score: number | null; comment: string | null; item: { title: string; due_on: string; scale: number; subject: string | null; assessment_type: string | null } };
type TransportItem = { enrollment_id: string; student: { name: string; reference: string }; classroom: string | null; monthly_tariff_cents: number | null; route: string | null; stop: string | null; frequency: string | null };
type MessageItem = { id: string; subject: string; body: string; sent_at: string; read_at: string | null };
type Pagination = { current_page: number; last_page: number; per_page: number; total: number };
type StudentFinance = { summary: { invoiced_cents: number; paid_cents: number; balance_cents: number }; invoices: { number: string; status: string; total_cents: number; paid_cents: number; balance_cents: number; periods: string[] }[]; payments: { items: { number: string; paid_on: string; amount_cents: number; method: string; cancellation_reason: string | null }[] } };

export default function MobileApp() {
  const [serverUrl, setServerUrl] = useState('');
  const [urlDraft, setUrlDraft] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [startupLoading, setStartupLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<LoginResult['user'] | null>(null);
  const [schools, setSchools] = useState<ApiSchool[]>([]);
  const [schoolId, setSchoolId] = useState('');
  const [tab, setTab] = useState<Tab>('home');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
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
  const [studentFinance, setStudentFinance] = useState<StudentFinance | null>(null);
  const [attendance, setAttendance] = useState<AttendanceItem[]>([]);
  const [grades, setGrades] = useState<GradeItem[]>([]);
  const [timetable, setTimetable] = useState<TimetableItem[]>([]);
  const [transportRows, setTransportRows] = useState<TransportItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [messagesMoreLoading, setMessagesMoreLoading] = useState(false);
  const [messagePagination, setMessagePagination] = useState<Pagination | null>(null);
  const [report, setReport] = useState<FinanceReport | null>(null);
  const [reportRange, setReportRange] = useState<'week' | 'month' | 'year'>('month');
  const [reportLoading, setReportLoading] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);

  const school = schools.find(item => item.id === schoolId) ?? null;
  const year = school?.current_year ?? null;
  const monthKey = useMemo(() => currentSchoolMonth(year), [year?.id, year?.starts_on, year?.ends_on]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(saved => {
      if (saved) { setServerUrl(saved); setUrlDraft(saved); }
      setStartupLoading(false);
    }).catch(() => setStartupLoading(false));
  }, []);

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
        apiRequest<{ items: MessageItem[]; pagination: Pagination }>(serverUrl, `/schools/${school.id}/messages?page=1`, token),
      ]);
      if (!alive) return;
      if (homeResult.status === 'fulfilled') setDashboard(homeResult.value);
      if (timetableResult.status === 'fulfilled') setTimetable(timetableResult.value.items);
      if (messagesResult.status === 'fulfilled') { setMessages(messagesResult.value.items); setMessagePagination(messagesResult.value.pagination); }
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
      await AsyncStorage.setItem(STORAGE_KEY, value);
      setServerUrl(value); setToken(null); setUser(null); setSchools([]); setSchoolId('');
      setLoginError(''); setShowSettings(false); setPortalOpen(false);
    } catch { setLoginError('Impossible d’enregistrer cette adresse sur l’appareil.'); }
  };

  const login = async () => {
    if (!serverUrl) { setShowSettings(true); return; }
    setLoginBusy(true); setLoginError('');
    try {
      const result = await apiRequest<LoginResult>(serverUrl, '/auth/login', null, { method: 'POST', body: JSON.stringify({ username: username.trim(), password, device_name: 'Manahij mobile' }) });
      const [profile, accessibleSchools] = await Promise.all([
        apiRequest<UserProfile>(serverUrl, '/me', result.token),
        apiRequest<ApiSchool[]>(serverUrl, '/schools', result.token),
      ]);
      if (!accessibleSchools.length) throw new Error('Aucun établissement actif n’est associé à ce compte.');
      setToken(result.token); setUser({ ...profile, schools: accessibleSchools }); setSchools(accessibleSchools); setSchoolId(accessibleSchools[0].id);
      setPassword(''); setTab('home'); setLoginError('');
    } catch (error) { setLoginError(errorMessage(error)); }
    finally { setLoginBusy(false); }
  };

  const logout = async () => {
    if (token && serverUrl) {
      try { await apiRequest(serverUrl, '/auth/logout', token, { method: 'POST' }); } catch { /* Le jeton est abandonné localement si le réseau est indisponible. */ }
    }
    setToken(null); setUser(null); setSchools([]); setSchoolId(''); setSelectedStudent(null); setStudentQuery(''); setPortalOpen(false); setTab('home'); setShowSettings(false);
  };

  const forgetAddress = async () => { await logout(); await AsyncStorage.removeItem(STORAGE_KEY); setServerUrl(''); setUrlDraft(''); setShowSettings(true); };

  if (startupLoading) return <SafeAreaView style={styles.loading}><ActivityIndicator color={C.green} /></SafeAreaView>;

  return <SafeAreaView style={styles.root}>
    <StatusBar style="dark" />
    <View style={styles.topbar}>
      <View style={styles.logo}><Text style={styles.logoText}>M</Text></View>
      <View style={{ flex: 1 }}><Text style={styles.brand}>Manahij</Text><Text style={styles.brandSub}>ESPACE ÉDUCATION</Text></View>
      {token && !showSettings && !portalOpen ? <TouchableOpacity accessibilityRole="button" style={styles.topAction} onPress={() => setPortalOpen(true)}><Text style={styles.topActionText}>Portail ↗</Text></TouchableOpacity> : null}
      {serverUrl ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Paramètres" style={styles.roundButton} onPress={() => { setUrlDraft(serverUrl); setShowSettings(true); }}><Text style={styles.roundIcon}>⚙</Text></TouchableOpacity> : null}
    </View>

    {showSettings || !serverUrl ? <SettingsScreen draft={urlDraft} setDraft={setUrlDraft} error={loginError} save={saveServerUrl} forget={serverUrl ? forgetAddress : undefined} back={serverUrl ? () => setShowSettings(false) : undefined} />
      : !token ? <LoginScreen url={serverUrl} username={username} setUsername={setUsername} password={password} setPassword={setPassword} error={loginError} busy={loginBusy} login={login} />
      : portalOpen ? <View style={styles.portalWrap}><TouchableOpacity style={styles.portalBack} onPress={() => setPortalOpen(false)}><Text style={styles.portalBackText}>‹  Retour à l’application</Text></TouchableOpacity><WebView key={serverUrl} source={{ uri: serverUrl }} startInLoadingState renderLoading={() => <View style={styles.loading}><ActivityIndicator color={C.green} /></View>} /> </View>
      : <>
        <View style={styles.screenHeader}><View style={{ flex: 1 }}><Text style={styles.eyebrow}>{school?.city || 'ESPACE DE GESTION'}</Text><Text style={styles.pageTitle}>{tabTitle(tab)}</Text></View>{school ? <View style={styles.yearBadge}><Text style={styles.schoolName}>{school.name}</Text><Text style={styles.yearText}>{year?.name ?? 'Année non définie'}</Text></View> : null}</View>
        {schools.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.schoolPicker}>{schools.map(item => <TouchableOpacity key={item.id} style={[styles.schoolChip, item.id === schoolId && styles.schoolChipActive]} onPress={() => { setSchoolId(item.id); setSelectedStudent(null); }}><Text style={[styles.schoolChipText, item.id === schoolId && styles.schoolChipTextActive]}>{item.name}</Text></TouchableOpacity>)}</ScrollView> : null}
        {screenError ? <TouchableOpacity style={styles.errorBanner} onPress={() => setScreenError('')}><Text style={styles.error}>{screenError}  ×</Text></TouchableOpacity> : null}
        {!year ? <View style={styles.content}><Panel title="Année scolaire indisponible"><Text style={styles.muted}>Aucune année scolaire n’est configurée pour cet établissement.</Text></Panel></View> : <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {tab === 'home' && <HomeScreen userName={user?.name ?? ''} dashboard={dashboard} />}
          {tab === 'students' && <StudentsScreen rows={students} query={studentQuery} setQuery={setStudentQuery} loading={studentsLoading} moreLoading={studentsMoreLoading} canLoadMore={Boolean(studentPagination && studentPagination.current_page < studentPagination.last_page)} loadMore={loadMoreStudents} total={studentPagination?.total ?? 0} selected={selectedStudent?.enrollment_id ?? ''} select={setSelectedStudent} finance={studentFinance} />}
          {tab === 'school' && <SchoolScreen timetable={timetable} messages={messages} messageCanLoadMore={Boolean(messagePagination && messagePagination.current_page < messagePagination.last_page)} messagesMoreLoading={messagesMoreLoading} loadMoreMessages={loadMoreMessages} attendance={attendance} grades={grades} transport={transportRows} selectedStudent={selectedStudent} canViewTransport={Boolean(school?.permissions['services.manage'])} month={monthKey} />}
          {tab === 'finance' && <FinanceScreen report={report} loading={reportLoading} />}
          {tab === 'reports' && <ReportsScreen report={report} loading={reportLoading} range={reportRange} setRange={setReportRange} />}
        </ScrollView>}
        <View style={styles.bottomNav}>{(['home', 'students', 'school', 'finance', 'reports'] as Tab[]).map(item => <TouchableOpacity key={item} accessibilityRole="tab" accessibilityState={{ selected: tab === item }} style={styles.navItem} onPress={() => setTab(item)}><Text style={[styles.navGlyph, tab === item && styles.navGlyphActive]}>{tabGlyph(item)}</Text><Text style={[styles.navLabel, tab === item && styles.navLabelActive]}>{tabLabel(item)}</Text></TouchableOpacity>)}</View>
      </>}
  </SafeAreaView>;
}

function SettingsScreen({ draft, setDraft, error, save, forget, back }: { draft: string; setDraft: (value: string) => void; error: string; save: () => void; forget?: () => void; back?: () => void }) {
  return <ScrollView contentContainerStyle={styles.settingsPage} keyboardShouldPersistTaps="handled"><View style={styles.connectionHero}><View style={styles.connectionMark}><Text style={styles.connectionMarkText}>M</Text></View><Text style={styles.eyebrow}>CONNEXION SÉCURISÉE</Text><Text style={styles.pageTitle}>Adresse de votre école</Text><Text style={styles.muted}>L’application utilise l’API v1 de votre établissement pour afficher les données autorisées par votre compte.</Text></View><Text style={styles.label}>Adresse de l’application</Text><TextInput autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://votre-ecole.example" value={draft} onChangeText={setDraft} style={styles.input} /><Text style={styles.help}>Utilisez l’adresse publique HTTPS de votre école sur un téléphone.</Text>{error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}<TouchableOpacity onPress={save} style={styles.primaryButton}><Text style={styles.primaryText}>Enregistrer l’adresse</Text></TouchableOpacity><View style={styles.privacyNote}><Text style={styles.privacyIcon}>✓</Text><Text style={styles.privacyText}>Le mot de passe n’est pas enregistré. Le jeton reste en mémoire pendant cette session et vous devrez vous reconnecter à la prochaine ouverture.</Text></View>{back ? <TouchableOpacity onPress={back} style={styles.secondaryButton}><Text style={styles.secondaryText}>Retour</Text></TouchableOpacity> : null}{forget ? <TouchableOpacity onPress={forget} style={styles.secondaryButton}><Text style={styles.dangerText}>Dissocier cette école</Text></TouchableOpacity> : null}</ScrollView>;
}

function LoginScreen({ url, username, setUsername, password, setPassword, error, busy, login }: { url: string; username: string; setUsername: (value: string) => void; password: string; setPassword: (value: string) => void; error: string; busy: boolean; login: () => void }) {
  return <ScrollView contentContainerStyle={styles.settingsPage} keyboardShouldPersistTaps="handled"><View style={styles.connectionHero}><View style={styles.connectionMark}><Text style={styles.connectionMarkText}>M</Text></View><Text style={styles.eyebrow}>VOTRE ESPACE ÉCOLE</Text><Text style={styles.pageTitle}>Connexion</Text><Text style={styles.muted}>Connectez-vous avec l’identifiant et le mot de passe fournis par votre établissement.</Text><Text style={styles.serverHint}>{url}</Text></View><Text style={styles.label}>Identifiant</Text><TextInput autoCapitalize="none" autoCorrect={false} autoComplete="username" value={username} onChangeText={setUsername} style={styles.input} placeholder="prenom.nom" returnKeyType="next" /><Text style={styles.label}>Mot de passe</Text><TextInput secureTextEntry autoComplete="password" value={password} onChangeText={setPassword} style={styles.input} placeholder="Votre mot de passe" onSubmitEditing={login} />{error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}<TouchableOpacity disabled={busy || !username || !password} onPress={login} style={[styles.primaryButton, (busy || !username || !password) && styles.disabledButton]}>{busy ? <ActivityIndicator color={C.white} /> : <Text style={styles.primaryText}>Se connecter</Text>}</TouchableOpacity><Text style={styles.help}>La connexion passe par l’API sécurisée de l’établissement. Aucun paiement n’est créé depuis l’application.</Text></ScrollView>;
}

function HomeScreen({ userName, dashboard }: { userName: string; dashboard: Dashboard | null }) {
  return <><View style={styles.welcome}><View style={{ flex: 1 }}><Text style={styles.welcomeCaption}>TABLEAU DE BORD</Text><Text style={styles.welcomeTitle}>Bonjour, {userName.split(' ')[0] || 'bienvenue'}</Text><Text style={styles.welcomeSub}>Données chargées depuis votre établissement.</Text></View><View style={styles.avatar}><Text style={styles.avatarText}>{initials(userName)}</Text></View></View><View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Vue d’ensemble</Text><Text style={styles.sectionHint}>{dashboard?.academic_year.name ?? 'Chargement…'}</Text></View><View style={styles.metricGrid}><Metric label="Élèves actifs" value={dashboard ? String(dashboard.students?.active ?? '—') : '…'} icon="É" tone="green" /><Metric label="Encaissements du mois" value={dashboard?.finance ? money(dashboard.finance.received_cents) : '—'} icon="↗" tone="blue" /><Metric label="Décaissements du mois" value={dashboard?.finance ? money(dashboard.finance.spent_cents) : '—'} icon="↘" tone="amber" /><Metric label="Solde net du mois" value={dashboard?.finance ? money(dashboard.finance.net_cents) : '—'} icon="=" tone="violet" /></View>{!dashboard ? <ActivityIndicator color={C.green} /> : null}</>;
}

function StudentsScreen({ rows, query, setQuery, loading, moreLoading, canLoadMore, loadMore, total, selected, select, finance }: { rows: ApiStudent[]; query: string; setQuery: (value: string) => void; loading: boolean; moreLoading: boolean; canLoadMore: boolean; loadMore: () => void; total: number; selected: string; select: (student: ApiStudent) => void; finance: StudentFinance | null }) {
  return <><Text style={styles.muted}>Les résultats suivent les droits de votre compte.</Text><TextInput accessibilityLabel="Rechercher un élève" placeholder="Nom, classe ou référence…" value={query} onChangeText={setQuery} style={styles.input} /><View style={styles.panel}><View style={styles.panelHeading}><Text style={styles.sectionTitle}>Élèves</Text><Text style={styles.sectionHint}>{loading ? 'Mise à jour…' : `${rows.length} sur ${total}`}</Text></View>{rows.map((student, index) => <TouchableOpacity key={student.enrollment_id} onPress={() => select(student)} style={[styles.studentRow, selected === student.enrollment_id && styles.studentSelected, index === rows.length - 1 && styles.noBorder]}><View style={styles.studentAvatar}><Text style={styles.studentInitial}>{initials(`${student.first_name} ${student.last_name}`)}</Text></View><View style={{ flex: 1 }}><Text style={styles.studentName}>{student.first_name} {student.last_name}</Text><Text style={styles.studentMeta}>{student.classroom ?? 'Classe non définie'} · {student.reference}</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>)}{!rows.length && !loading ? <Text style={styles.empty}>Aucun élève trouvé.</Text> : null}{canLoadMore ? <TouchableOpacity accessibilityRole="button" disabled={moreLoading} onPress={loadMore} style={styles.secondaryButton}><Text style={styles.secondaryText}>{moreLoading ? 'Chargement…' : 'Charger la suite'}</Text></TouchableOpacity> : null}</View>{selected ? <Panel title="Dossier financier sélectionné">{finance ? <View style={styles.detailGrid}><Metric label="Facturé" value={money(finance.summary.invoiced_cents)} icon="▤" tone="blue" /><Metric label="Payé" value={money(finance.summary.paid_cents)} icon="✓" tone="green" /><Metric label="Solde" value={money(finance.summary.balance_cents)} icon="!" tone="amber" /></View> : <ActivityIndicator color={C.green} />}<Text style={styles.help}>Touchez un élève pour charger son dossier. Le solde est calculé avec les règlements et remises actifs.</Text></Panel> : null}</>;
}

function SchoolScreen({ timetable, messages, messageCanLoadMore, messagesMoreLoading, loadMoreMessages, attendance, grades, transport, selectedStudent, canViewTransport, month }: { timetable: TimetableItem[]; messages: MessageItem[]; messageCanLoadMore: boolean; messagesMoreLoading: boolean; loadMoreMessages: () => void; attendance: AttendanceItem[]; grades: GradeItem[]; transport: TransportItem[]; selectedStudent: ApiStudent | null; canViewTransport: boolean; month: string }) {
  return <><Text style={styles.muted}>Emploi du temps, suivi de l’élève sélectionné et messages reçus.</Text><Panel title="Emploi du temps">{timetable.slice(0, 20).map(item => <View key={item.id} style={styles.listRow}><Text style={styles.listTitle}>{weekdayName(item.weekday)} · {item.starts_at.slice(0, 5)}–{item.ends_at.slice(0, 5)}</Text><Text style={styles.listMeta}>{item.subject ?? 'Cours'} · {item.classroom.name}{item.room ? ` · ${item.room}` : ''}</Text></View>)}{!timetable.length ? <Text style={styles.empty}>Aucun créneau disponible pour ce compte.</Text> : null}</Panel>{selectedStudent ? <><Panel title={`Présences · ${selectedStudent.first_name} ${selectedStudent.last_name} · ${month}`}>{attendance.slice(0, 10).map((item, index) => <View key={`${item.date}-${item.slot}-${index}`} style={styles.listRow}><Text style={styles.listTitle}>{item.date} · {item.slot}</Text><Text style={styles.listMeta}>{item.status}{item.justified ? ' · Justifiée' : ''}{item.reason ? ` · ${item.reason}` : ''}</Text></View>)}{!attendance.length ? <Text style={styles.empty}>Aucune présence pour cette période.</Text> : null}</Panel><Panel title="Notes publiées">{grades.slice(0, 10).map(grade => <View key={grade.id} style={styles.listRow}><Text style={styles.listTitle}>{grade.item.title} · {grade.score ?? '—'}/{grade.item.scale}</Text><Text style={styles.listMeta}>{grade.item.subject ?? 'Matière'}{grade.item.due_on ? ` · ${grade.item.due_on}` : ''}{grade.comment ? ` · ${grade.comment}` : ''}</Text></View>)}{!grades.length ? <Text style={styles.empty}>Aucune note publiée pour cet élève.</Text> : null}</Panel></> : <Panel title="Dossier scolaire"><Text style={styles.muted}>Sélectionnez un élève dans l’onglet Élèves pour afficher ses présences et ses notes.</Text></Panel>}{canViewTransport ? <Panel title={`Transport actif · ${month}`}>{transport.slice(0, 30).map(item => <View key={item.enrollment_id} style={styles.listRow}><Text style={styles.listTitle}>{item.student.name}</Text><Text style={styles.listMeta}>{item.classroom ?? 'Classe non définie'} · {item.route ?? 'Circuit non affecté'}{item.stop ? ` · ${item.stop}` : ''} · {item.monthly_tariff_cents === null ? 'Tarif non défini' : money(item.monthly_tariff_cents)}</Text></View>)}{!transport.length ? <Text style={styles.empty}>Aucun élève avec transport actif pour ce mois.</Text> : null}</Panel> : null}<Panel title="Messages reçus">{messages.slice(0, 10).map(message => <View key={message.id} style={styles.listRow}><Text style={styles.listTitle}>{message.subject}</Text><Text style={styles.listMeta}>{message.body}</Text><Text style={styles.listMeta}>{new Date(message.sent_at).toLocaleDateString('fr-FR')} · {message.read_at ? 'Lu' : 'Non lu'}</Text></View>)}{!messages.length ? <Text style={styles.empty}>Aucun message reçu.</Text> : null}{messageCanLoadMore ? <TouchableOpacity accessibilityRole="button" disabled={messagesMoreLoading} onPress={loadMoreMessages} style={styles.secondaryButton}><Text style={styles.secondaryText}>{messagesMoreLoading ? 'Chargement…' : 'Charger la suite'}</Text></TouchableOpacity> : null}</Panel></>;
}

function FinanceScreen({ report, loading }: { report: FinanceReport | null; loading: boolean }) {
  return <><Text style={styles.muted}>Encaissements et décaissements du mois sélectionné dans Rapports.</Text>{report ? <><View style={styles.financeTotal}><Text style={styles.financeTotalLabel}>ENCAISSEMENTS DE LA PÉRIODE</Text><Text style={styles.financeTotalValue}>{money(report.received_cents)}</Text><Text style={styles.financeTotalFoot}>Différence nette : {money(report.net_cents)}</Text></View><Panel title="Mouvements par mode de paiement">{report.methods.map(method => <View key={method.key} style={styles.methodRow}><Text style={styles.listTitle}>{method.label}</Text><Text style={styles.listMeta}>Entrées {money(method.income_cents)} · Sorties {money(method.expense_cents)}</Text><Text style={styles.methodNet}>Différence {money(method.net_cents)}</Text></View>)}{!report.methods.length ? <Text style={styles.empty}>Aucun mouvement sur la période.</Text> : null}</Panel><Panel title="Derniers encaissements">{report.receipts.items.slice(0, 10).map(item => <ActivityRow key={item.number} title={item.student} detail={`${item.number} · ${item.method} · ${item.paid_on}`} amount={money(item.amount_cents)} />)}{!report.receipts.items.length ? <Text style={styles.empty}>Aucun encaissement sur la période.</Text> : null}</Panel></> : <LoadingOrEmpty loading={loading} />}</>;
}

function ReportsScreen({ report, loading, range, setRange }: { report: FinanceReport | null; loading: boolean; range: 'week' | 'month' | 'year'; setRange: (value: 'week' | 'month' | 'year') => void }) {
  return <><Text style={styles.muted}>Choisissez une période pour charger les rapports financiers.</Text><View style={styles.periodRow}>{(['week', 'month', 'year'] as const).map(value => <TouchableOpacity key={value} onPress={() => setRange(value)} style={[styles.pill, range === value && styles.pillActive]}><Text style={[styles.pillText, range === value && styles.pillTextActive]}>{value === 'week' ? 'Cette semaine' : value === 'month' ? 'Ce mois' : 'Cette année'}</Text></TouchableOpacity>)}</View>{report ? <><View style={styles.metricGrid}><Metric label="Encaissements" value={money(report.received_cents)} icon="↗" tone="green" /><Metric label="Décaissements" value={money(report.spent_cents)} icon="↘" tone="amber" /><Metric label="Différence nette" value={money(report.net_cents)} icon="=" tone="blue" /></View><Panel title="Mouvements par mode de paiement">{report.methods.map(method => <View key={method.key} style={styles.chartRow}><View style={{ flex: 1 }}><Text style={styles.listTitle}>{method.label}</Text><Text style={styles.listMeta}>Entrées {money(method.income_cents)}</Text></View><View style={styles.chartTrack}><View style={[styles.chartBar, { width: `${barPercent(method.income_cents, report.methods)}%` }]} /></View></View>)}{!report.methods.length ? <Text style={styles.empty}>Aucun mouvement sur cette période.</Text> : null}</Panel><Panel title="Encaissements annulés">{report.cancelled_receipts.map(item => <ActivityRow key={item.number} title={`${item.student} · ${item.number}`} detail={`${item.paid_on} · Motif : ${item.reason || 'Non précisé'}`} amount={money(item.amount_cents)} />)}{!report.cancelled_receipts.length ? <Text style={styles.empty}>Aucun encaissement annulé sur cette période.</Text> : null}</Panel></> : <LoadingOrEmpty loading={loading} />}</>;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <View style={styles.panel}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>; }
function Metric({ label, value, icon, tone }: { label: string; value: string; icon: string; tone: string }) { return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: tones[tone].bg }]}><Text style={{ color: tones[tone].fg, fontWeight: '800' }}>{icon}</Text></View><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>; }
function ActivityRow({ title, detail, amount }: { title: string; detail: string; amount: string }) { return <View style={styles.activityRow}><View style={styles.activityMark}><Text style={styles.activityMarkText}>↗</Text></View><View style={{ flex: 1 }}><Text style={styles.activityTitle}>{title}</Text><Text style={styles.activityDetail}>{detail}</Text></View><Text style={styles.activityAmount}>{amount}</Text></View>; }
function LoadingOrEmpty({ loading }: { loading: boolean }) { return <View style={styles.loadingInline}>{loading ? <ActivityIndicator color={C.green} /> : <Text style={styles.empty}>Aucune donnée financière à afficher.</Text>}</View>; }
function errorMessage(error: unknown) { return error instanceof Error ? error.message : 'Une erreur est survenue.'; }
function currentSchoolMonth(year: ApiSchool['current_year']) { if (!year) return ''; return clampDate(localDate(), year).slice(0, 7); }
function monthDates(month: string, year: NonNullable<ApiSchool['current_year']>) { const from = `${month}-01`; const today = clampDate(localDate(), year); const monthEnd = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0); const end = `${monthEnd.getFullYear()}-${String(monthEnd.getMonth() + 1).padStart(2, '0')}-${String(monthEnd.getDate()).padStart(2, '0')}`; return { from: from < year.starts_on ? year.starts_on : from, to: today < end ? today : end > year.ends_on ? year.ends_on : end }; }
function reportDates(range: 'week' | 'month' | 'year', year: NonNullable<ApiSchool['current_year']>) { const today = clampDate(localDate(), year); const now = new Date(`${today}T12:00:00`); let from = today; if (range === 'week') { const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7)); from = localDate(monday); } else if (range === 'month') from = `${today.slice(0, 7)}-01`; else from = year.starts_on; if (from < year.starts_on) from = year.starts_on; return { from, to: today }; }
function clampDate(date: string, year: NonNullable<ApiSchool['current_year']>) { return date < year.starts_on ? year.starts_on : date > year.ends_on ? year.ends_on : date; }
function barPercent(value: number, methods: FinanceReport['methods']) { const max = Math.max(1, ...methods.map(item => item.income_cents)); return Math.max(3, Math.round(value / max * 100)); }
function initials(name: string) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map(value => value[0]).join('').toUpperCase() || 'M'; }
function weekdayName(day: number) { return ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'][Math.max(1, Math.min(day, 7)) - 1]; }
function tabTitle(tab: Tab) { return ({ home: 'Accueil', students: 'Élèves', school: 'Vie scolaire', finance: 'Finances', reports: 'Rapports financiers', portal: 'Portail web' } as Record<Tab, string>)[tab]; }
function tabLabel(tab: Tab) { return ({ home: 'Accueil', students: 'Élèves', school: 'École', finance: 'Finances', reports: 'Rapports', portal: 'Portail' } as Record<Tab, string>)[tab]; }
function tabGlyph(tab: Tab) { return ({ home: '⌂', students: '♙', school: '▦', finance: '▣', reports: '▥', portal: '↗' } as Record<Tab, string>)[tab]; }

const C = { green: '#117d72', dark: '#163f3a', text: '#1d3735', muted: '#758784', border: '#e2ebe7', canvas: '#f4f7f5', white: '#ffffff' };
const tones: Record<string, { bg: string; fg: string }> = { green: { bg: '#e3f3ec', fg: '#117d72' }, blue: { bg: '#e9efff', fg: '#526fc2' }, amber: { bg: '#fff2dc', fg: '#b77818' }, violet: { bg: '#f0ebff', fg: '#7958bd' } };
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.canvas }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.canvas }, topbar: { height: 65, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, gap: 10 }, logo: { width: 39, height: 39, backgroundColor: C.green, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }, logoText: { fontSize: 22, fontWeight: '900', color: C.white }, brand: { fontSize: 17, fontWeight: '800', color: C.dark }, brandSub: { fontSize: 9, letterSpacing: 1.3, color: C.muted, marginTop: 2 }, roundButton: { width: 38, height: 38, borderWidth: 1, borderColor: C.border, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }, roundIcon: { fontSize: 17, color: C.green }, topAction: { paddingHorizontal: 10, paddingVertical: 9, borderRadius: 11, backgroundColor: '#edf6f1' }, topActionText: { color: C.green, fontWeight: '800', fontSize: 11 },
  screenHeader: { paddingHorizontal: 17, paddingTop: 16, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, eyebrow: { color: C.green, fontSize: 9, fontWeight: '800', letterSpacing: 1.3, marginBottom: 5 }, pageTitle: { fontSize: 22, fontWeight: '800', color: C.dark }, yearBadge: { alignItems: 'flex-end', maxWidth: 155 }, schoolName: { fontSize: 10, fontWeight: '800', color: C.dark, textAlign: 'right' }, yearText: { fontSize: 9, color: C.muted, marginTop: 3 }, schoolPicker: { paddingHorizontal: 17, paddingBottom: 8, gap: 7 }, schoolChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: C.white, borderWidth: 1, borderColor: C.border }, schoolChipActive: { backgroundColor: C.dark, borderColor: C.dark }, schoolChipText: { color: C.muted, fontSize: 10, fontWeight: '700' }, schoolChipTextActive: { color: C.white }, content: { paddingHorizontal: 16, paddingBottom: 25 },
  bottomNav: { minHeight: 62, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingBottom: 3 }, navItem: { alignItems: 'center', justifyContent: 'center', minWidth: 55, paddingVertical: 5, gap: 3 }, navGlyph: { fontSize: 18, color: '#84948f' }, navGlyphActive: { color: C.green }, navLabel: { fontSize: 9, fontWeight: '600', color: '#84948f' }, navLabelActive: { color: C.green, fontWeight: '800' },
  muted: { fontSize: 12, color: C.muted, lineHeight: 18, marginBottom: 13 }, input: { height: 46, borderRadius: 12, borderWidth: 1, borderColor: '#d8e4de', backgroundColor: C.white, paddingHorizontal: 13, fontSize: 13, color: C.text, marginBottom: 12 }, panel: { backgroundColor: C.white, borderRadius: 15, borderWidth: 1, borderColor: C.border, padding: 13, marginBottom: 12 }, panelHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 11, marginTop: 4 }, sectionTitle: { fontSize: 13, fontWeight: '800', color: C.dark, marginBottom: 9 }, sectionHint: { fontSize: 10, color: C.muted },
  welcome: { backgroundColor: C.dark, borderRadius: 17, padding: 17, flexDirection: 'row', alignItems: 'center', marginBottom: 16 }, welcomeCaption: { fontSize: 9, color: '#8ed0bb', fontWeight: '700', letterSpacing: 1.4 }, welcomeTitle: { fontSize: 19, color: C.white, fontWeight: '800', marginTop: 7 }, welcomeSub: { color: '#d1e1dc', fontSize: 11, marginTop: 5 }, avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#e4f3ed', alignItems: 'center', justifyContent: 'center' }, avatarText: { color: C.green, fontSize: 13, fontWeight: '800' }, metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 12 }, metric: { width: '48%', flexGrow: 1, minHeight: 94, backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.border, padding: 11 }, detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, metricIcon: { width: 25, height: 25, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 7 }, metricLabel: { fontSize: 9, color: C.muted, marginBottom: 4 }, metricValue: { fontSize: 13, fontWeight: '800', color: C.dark },
  studentRow: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: 1, borderBottomColor: '#edf1ef', paddingHorizontal: 3 }, studentSelected: { backgroundColor: '#f2f8f4' }, studentAvatar: { width: 34, height: 34, borderRadius: 12, backgroundColor: '#e5f2ec', alignItems: 'center', justifyContent: 'center' }, studentInitial: { color: C.green, fontSize: 10, fontWeight: '800' }, studentName: { fontSize: 11, fontWeight: '800', color: C.dark }, studentMeta: { fontSize: 9, color: C.muted, marginTop: 4 }, chevron: { fontSize: 23, color: C.muted, paddingHorizontal: 5 }, noBorder: { borderBottomWidth: 0 }, empty: { fontSize: 11, color: C.muted, textAlign: 'center', padding: 16 },
  listRow: { paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: '#edf1ef' }, listTitle: { fontSize: 11, color: C.dark, fontWeight: '700' }, listMeta: { fontSize: 9, color: C.muted, marginTop: 4, lineHeight: 14 }, methodRow: { borderBottomWidth: 1, borderBottomColor: '#edf1ef', paddingVertical: 10 }, methodNet: { fontSize: 10, fontWeight: '800', color: C.green, marginTop: 4 }, chartRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: 1, borderBottomColor: '#edf1ef' }, chartTrack: { height: 9, flex: 0.8, borderRadius: 6, backgroundColor: '#edf3f0', overflow: 'hidden' }, chartBar: { height: '100%', backgroundColor: '#54aa91', borderRadius: 6 }, financeTotal: { backgroundColor: C.dark, borderRadius: 16, padding: 17, marginBottom: 12 }, financeTotalLabel: { fontSize: 9, letterSpacing: 1, fontWeight: '700', color: '#9bd3c2' }, financeTotalValue: { fontSize: 23, fontWeight: '900', color: C.white, marginTop: 8 }, financeTotalFoot: { fontSize: 10, color: '#d2e4df', marginTop: 6 }, periodRow: { flexDirection: 'row', gap: 7, marginBottom: 12 }, pill: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 20, backgroundColor: '#eaf0ed' }, pillActive: { backgroundColor: C.dark }, pillText: { fontSize: 10, fontWeight: '700', color: C.muted }, pillTextActive: { color: C.white }, activityRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderBottomColor: '#edf1ef' }, activityMark: { width: 28, height: 28, borderRadius: 9, backgroundColor: '#eaf5ef', alignItems: 'center', justifyContent: 'center' }, activityMarkText: { fontWeight: '800', color: C.green }, activityTitle: { fontSize: 10, fontWeight: '700', color: C.text }, activityDetail: { fontSize: 8, color: C.muted, marginTop: 3 }, activityAmount: { fontSize: 9, fontWeight: '800', color: C.dark }, loadingInline: { minHeight: 100, alignItems: 'center', justifyContent: 'center' },
  settingsPage: { padding: 22, paddingTop: 30, flexGrow: 1 }, connectionHero: { alignItems: 'flex-start', marginBottom: 10 }, connectionMark: { width: 58, height: 58, borderRadius: 19, backgroundColor: '#e3f3ec', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }, connectionMarkText: { fontSize: 30, fontWeight: '900', color: C.green }, label: { fontSize: 11, fontWeight: '700', color: C.dark, marginBottom: 7, marginTop: 16 }, help: { fontSize: 10, lineHeight: 16, color: C.muted, marginTop: 4 }, serverHint: { fontSize: 10, color: C.green, marginTop: 12 }, primaryButton: { height: 48, borderRadius: 12, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', marginTop: 15 }, primaryText: { color: C.white, fontSize: 13, fontWeight: '800' }, disabledButton: { opacity: 0.5 }, secondaryButton: { height: 44, borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', marginTop: 10 }, secondaryText: { color: C.dark, fontSize: 12, fontWeight: '700' }, dangerText: { color: '#b33b3b', fontSize: 12, fontWeight: '700' }, error: { color: '#b33b3b', fontSize: 11, lineHeight: 16, marginTop: 8 }, errorBanner: { marginHorizontal: 16, marginBottom: 8, backgroundColor: '#fff0ed', borderRadius: 10, padding: 10 }, privacyNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#edf6f1', borderRadius: 12, padding: 12, marginTop: 14 }, privacyIcon: { color: C.green, fontWeight: '800' }, privacyText: { flex: 1, fontSize: 10, lineHeight: 15, color: C.dark }, portalWrap: { flex: 1 }, portalBack: { padding: 12, backgroundColor: C.white }, portalBackText: { color: C.green, fontWeight: '700' },
});
