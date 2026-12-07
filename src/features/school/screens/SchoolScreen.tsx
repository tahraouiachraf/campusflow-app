import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Text, t, useLanguage } from '@/i18n';
import type { Language } from '@/i18n';
import { CampusIcon } from '@/components/CampusIcon';
import type { ApiStudent } from '@/api';
import type { AttendanceItem, GradeItem, MessageItem, SchoolPage, TimetableItem, TransportItem } from '@/types';
import { getSchoolPalette } from '@/theme';
import { weekdayName } from '@/utils';
import { money } from '@/api';
import { EmptyState } from '@/components/EmptyState';
import { SkeletonRows } from '@/components/Shared';
import { MessagesScreen } from './MessagesScreen';
import { SchoolProfileCard } from '../components/SchoolProfileCard';
import { SchoolServicesGrid } from '../components/SchoolServiceCard';
import type { SchoolService } from '../components/SchoolServiceCard';
import { createSchoolStyles } from '../components/school.styles';
import { MOBILE_FEATURES } from '@/config/app';

type Props = {
  page: SchoolPage; loading: boolean; hasError?: boolean; errorMessage?: string; setPage: (value: SchoolPage) => void;
  openStudents: () => void; students: ApiStudent[]; studentTotal: number; studentsLoading: boolean;
  onStudentSelect: (student: ApiStudent) => void; timetable: TimetableItem[]; messages: MessageItem[];
  unreadMessagesCount: number; messageCanLoadMore: boolean; messagesMoreLoading: boolean; loadMoreMessages: () => void;
  attendance: AttendanceItem[]; grades: GradeItem[]; transport: TransportItem[]; selectedStudent: ApiStudent | null;
  canViewTransport: boolean; month: string; onMonthChange: (month: string) => void; yearName: string; yearStartsOn: string; yearEndsOn: string; schoolName?: string;
  darkMode?: boolean; messagesError?: string; messagesRefreshing?: boolean; refreshMessages?: () => void; retryMessages?: () => void;
  messagesFilter?: 'all' | 'unread'; changeMessagesFilter?: (filter: 'all' | 'unread') => void; onRetry?: () => void;
};

const weekdayKeys = [1, 2, 3, 4, 5, 6, 7];

export function SchoolScreen(props: Props) {
  const { page, loading, hasError = false, setPage, openStudents, students, studentTotal, studentsLoading, onStudentSelect,
    timetable, messages, unreadMessagesCount, messageCanLoadMore, messagesMoreLoading, loadMoreMessages, attendance, grades,
    transport, selectedStudent, canViewTransport, month, onMonthChange, yearName, yearStartsOn, yearEndsOn, schoolName = '', darkMode = false,
    messagesError, messagesRefreshing = false, refreshMessages = () => undefined, retryMessages = () => undefined,
    messagesFilter = 'all', changeMessagesFilter = () => undefined, onRetry = () => undefined } = props;
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const s = useMemo(() => createSchoolStyles(palette), [darkMode]);
  useEffect(() => { if (page === 'learning' && !MOBILE_FEATURES.grades) setPage('home'); }, [page, setPage]);
  const pageName = page === 'home' ? t(language, 'Vie scolaire') : page === 'timetable' ? t(language, 'Emploi du temps') : page === 'attendance' ? t(language, 'Présences et retards') : page === 'learning' ? t(language, 'Notes et résultats') : page === 'transport' ? t(language, 'Transport scolaire') : t(language, 'Messages');
  if (page === 'learning' && !MOBILE_FEATURES.grades) return null;
  if (page === 'messages') return <MessagesScreen messages={messages} unreadCount={unreadMessagesCount} schoolName={schoolName} loading={loading} error={messagesError} refreshing={messagesRefreshing} canLoadMore={messageCanLoadMore} moreLoading={messagesMoreLoading} darkMode={darkMode} onRefresh={refreshMessages} onRetry={retryMessages} onLoadMore={loadMoreMessages} filter={messagesFilter} filtering={loading} onFilterChange={changeMessagesFilter} />;

  const services: SchoolService[] = page === 'home' ? [
    { key: 'timetable', icon: 'calendar', title: 'Emploi du temps', description: 'Cours et horaires de la semaine', onPress: () => setPage('timetable') },
    { key: 'attendance', icon: 'attendance', title: 'Présences et retards', description: selectedStudent ? `${selectedStudent.first_name} ${selectedStudent.last_name}` : 'Choisir un enfant pour consulter le suivi', onPress: () => setPage('attendance') },
    ...(canViewTransport ? [{ key: 'transport', icon: 'transport' as const, title: 'Transport scolaire', description: `${transport.length} ${t(language, 'élèves actifs')}`, onPress: () => setPage('transport') }] : []),
  ] : [];

  return <View style={s.screen}>
    {page === 'home' ? <View style={s.pageHeading}>
      <View style={s.headingCopy}><Text style={s.title}>{pageName}</Text><Text style={s.subtitle}>{t(language, 'Retrouvez ici le suivi scolaire de vos enfants.')}</Text></View>
      <View style={s.headingIcon}><CampusIcon name="schoolLife" size={24} color={palette.accent} /></View>
    </View> : null}

    {page === 'home' ? <>
      <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading} onSelect={onStudentSelect} onViewAll={openStudents} styles={s} />
      {studentsLoading && students.length === 0 ? <View style={s.surfaceCard}><SkeletonRows count={2} variant="student" /></View> : null}
      {!studentsLoading && studentTotal === 0 ? <View style={s.surfaceCard}><EmptyState icon="children" title="Aucun enfant associé" description="Les profils scolaires liés à votre compte apparaîtront ici." /></View> : null}
      <SectionTitle title="Services scolaires" subtitle="Accédez aux informations essentielles" s={s} />
      <SchoolServicesGrid items={services} styles={s} darkMode={darkMode} />
      {hasError ? <RetryCard message={props.errorMessage ?? t(language, 'Impossible de charger les données scolaires.')} onRetry={onRetry} s={s} /> : null}
      {selectedStudent ? <SchoolHighlights student={selectedStudent} timetable={timetable} attendance={attendance} setPage={setPage} darkMode={darkMode} s={s} /> : null}
    </> : null}

    {page === 'timetable' ? <TimetableView items={timetable} loading={loading} error={hasError} mode={undefined} onRetry={onRetry} s={s} darkMode={darkMode} /> : null}
    {page === 'attendance' ? <AttendanceView student={selectedStudent} items={attendance} month={month} yearStartsOn={yearStartsOn} yearEndsOn={yearEndsOn} onMonthChange={onMonthChange} loading={loading} error={hasError} onRetry={onRetry} openStudents={openStudents} s={s} darkMode={darkMode} /> : null}
    {page === 'learning' && MOBILE_FEATURES.grades ? <GradesView student={selectedStudent} items={grades} loading={loading} error={hasError} onRetry={onRetry} openStudents={openStudents} s={s} darkMode={darkMode} /> : null}
    {page === 'transport' ? canViewTransport ? <View style={s.surfaceCard}>
      <View style={s.surfaceHeader}><View style={s.smallIcon}><CampusIcon name="transport" size={19} color={palette.accent} /></View><View style={s.headingCopy}><Text style={s.sectionTitle}>{t(language, 'Transport scolaire')}</Text><Text style={s.meta}>{month}</Text></View></View>
      {transport.map(row => <View key={row.enrollment_id} style={s.eventCard}><View style={[s.eventIcon, { backgroundColor: palette.iconBlueBg }]}><CampusIcon name="transport" size={18} color={palette.accent} /></View><View style={s.eventCopy}><Text style={s.eventTitle}>{row.student.name}</Text><Text style={s.eventMeta}>{row.classroom ?? t(language, 'Classe non définie')} · {row.route ?? t(language, 'Circuit non affecté')}{row.stop ? ` · ${row.stop}` : ''}</Text></View><Text style={s.meta}>{row.monthly_tariff_cents === null ? '—' : money(row.monthly_tariff_cents)}</Text></View>)}
      {!transport.length && loading ? <SkeletonRows count={4} variant="student" /> : null}{!transport.length && !loading && !hasError ? <EmptyState icon="transport" title="Aucun élève avec transport actif pour ce mois." /> : null}
      {hasError ? <RetryCard message={props.errorMessage ?? t(language, 'Impossible de charger les données scolaires.')} onRetry={onRetry} s={s} /> : null}
    </View> : <View style={s.surfaceCard}><EmptyState icon="shield" title="Accès indisponible" description="Votre compte ne dispose pas de l’autorisation de consulter le transport." /></View> : null}
  </View>;
}

function SectionTitle({ title, subtitle, s }: { title: string; subtitle: string; s: ReturnType<typeof createSchoolStyles> }) {
  return <View style={s.sectionHeading}><View><Text style={s.sectionTitle}>{title}</Text><Text style={s.sectionSubtitle}>{subtitle}</Text></View></View>;
}
function RetryCard({ message, onRetry, s }: { message: string; onRetry: () => void; s: ReturnType<typeof createSchoolStyles> }) {
  const language = useLanguage();
  return <View style={s.error}><Text style={s.errorText}>{message}</Text><Pressable accessibilityRole="button" onPress={onRetry} style={({ pressed }) => [s.retry, pressed && { opacity: 0.75 }]}><Text style={s.retryText}>{t(language, 'Réessayer')}</Text></Pressable></View>;
}

function SchoolHighlights({ student, timetable, attendance, setPage, darkMode, s }: { student: ApiStudent; timetable: TimetableItem[]; attendance: AttendanceItem[]; setPage: (page: SchoolPage) => void; darkMode: boolean; s: ReturnType<typeof createSchoolStyles> }) {
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const latestAttendance = attendance[0];
  const today = new Date().getDay() || 7;
  const upcomingClasses = timetable.filter(item => item.weekday >= today).slice().sort((a, b) => (a.weekday - today) - (b.weekday - today) || a.starts_at.localeCompare(b.starts_at)).slice(0, 3);
  return <View style={s.highlightGroup}>
    <SectionTitle title="Suivi de l’enfant" subtitle={`${student.first_name} ${student.last_name}`} s={s} />
    {upcomingClasses.map((item, index) => <Highlight key={`${item.id}-${index}`} icon="calendar" title={item.subject ?? 'Cours'} meta={`${t(language, weekdayName(item.weekday))} · ${item.starts_at.slice(0, 5)}–${item.ends_at.slice(0, 5)} · ${item.classroom.name}`} onPress={() => setPage('timetable')} s={s} palette={palette} />)}
    {latestAttendance ? <Highlight icon="attendance" title={latestAttendance.status} meta={`${latestAttendance.date} · ${latestAttendance.slot}${latestAttendance.justified ? ` · ${t(language, 'Justifiée')}` : ''}`} onPress={() => setPage('attendance')} s={s} palette={palette} /> : null}
  </View>;
}
function Highlight({ icon, title, meta, onPress, s, palette }: { icon: 'calendar' | 'attendance' | 'grades'; title: string; meta: string; onPress: () => void; s: ReturnType<typeof createSchoolStyles>; palette: ReturnType<typeof getSchoolPalette> }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.eventCard, pressed && { opacity: 0.8 }]}><View style={[s.eventIcon, { backgroundColor: icon === 'attendance' ? palette.iconTealBg : icon === 'grades' ? palette.iconAmberBg : palette.iconBlueBg }]}><CampusIcon name={icon} size={18} color={icon === 'attendance' ? palette.success : icon === 'grades' ? palette.warning : palette.accent} /></View><View style={s.eventCopy}><Text style={s.eventTitle} numberOfLines={1}>{title}</Text><Text style={s.eventMeta} numberOfLines={2}>{meta}</Text></View><CampusIcon name="chevron" size={17} color={palette.muted} /></Pressable>;
}

function TimetableView({ items, loading, error, onRetry, s, darkMode }: { items: TimetableItem[]; loading: boolean; error: boolean; mode?: undefined; onRetry: () => void; s: ReturnType<typeof createSchoolStyles>; darkMode: boolean }) {
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const today = new Date().getDay() || 7;
  const weekdays = useMemo(() => [...new Set(items.map(item => item.weekday))].sort((a, b) => a - b), [items]);
  const [day, setDay] = useState<number | null>(null);
  const effectiveDay = day ?? (weekdays.includes(today) ? today : weekdays[0] ?? null);
  const visible = items.filter(item => effectiveDay === null || item.weekday === effectiveDay).slice().sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  return <View style={s.surfaceCard}>
    <View style={s.surfaceHeader}><View style={s.smallIcon}><CampusIcon name="calendar" size={20} color={palette.accent} /></View><View style={s.headingCopy}><Text style={s.sectionTitle}>{t(language, 'Emploi du temps')}</Text><Text style={s.meta}>{t(language, 'Cours récurrents publiés par votre établissement')}</Text></View></View>
    {weekdays.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.daySelector}>{weekdays.map(value => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: effectiveDay === value }} onPress={() => setDay(value)} style={[s.dayChip, effectiveDay === value && s.dayChipActive, value === today && s.dayChipToday]}><Text style={[s.dayLabel, effectiveDay === value && s.dayActiveText]}>{t(language, weekdayName(value)).slice(0, 3)}</Text><Text style={[s.dayNumber, effectiveDay === value && s.dayActiveText]}>{t(language, weekdayName(value))}</Text></Pressable>)}</ScrollView> : null}
    {visible.map(item => <View key={item.id} style={s.courseCard}><View style={s.courseTime}><Text style={s.courseHours}>{item.starts_at.slice(0, 5)}</Text><Text style={s.courseDay}>{item.ends_at.slice(0, 5)}</Text></View><View style={s.courseCopy}><Text style={s.courseSubject}>{item.subject ?? t(language, 'Cours')}</Text><Text style={s.courseMeta}>{item.classroom.name}{item.room ? ` · ${item.room}` : ''}{item.teacher ? ` · ${item.teacher}` : ''}</Text></View></View>)}
    {!items.length && loading ? <SkeletonRows count={4} variant="course" /> : null}{!items.length && !loading && !error ? <EmptyState icon="calendar" title="Aucun cours à afficher" description="Les cours publiés par votre établissement apparaîtront ici." /> : null}
    {items.length > 0 && !visible.length ? <EmptyState icon="calendar" title="Aucun cours ce jour-là." /> : null}{error ? <RetryCard message={t(language, 'Impossible de charger l’emploi du temps.')} onRetry={onRetry} s={s} /> : null}
  </View>;
}

function AttendanceView({ student, items, month, yearStartsOn, yearEndsOn, onMonthChange, loading, error, onRetry, openStudents, s, darkMode }: { student: ApiStudent | null; items: AttendanceItem[]; month: string; yearStartsOn: string; yearEndsOn: string; onMonthChange: (month: string) => void; loading: boolean; error: boolean; onRetry: () => void; openStudents: () => void; s: ReturnType<typeof createSchoolStyles>; darkMode: boolean }) {
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const months = useMemo(() => availableMonths(yearStartsOn, yearEndsOn), [yearStartsOn, yearEndsOn]);
  const tally = useMemo(() => {
    const result = { present: 0, absent: 0, late: 0, justified: 0, recognized: 0 };
    items.forEach(item => {
      const value = item.status.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      if (value.includes('present') || value.includes('presence')) { result.present += 1; result.recognized += 1; }
      else if (value.includes('absent')) { result.absent += 1; result.recognized += 1; if (item.justified) result.justified += 1; }
      else if (value.includes('retard') || value.includes('late')) { result.late += 1; result.recognized += 1; }
    });
    return result;
  }, [items]);
  if (!student) return <SelectStudent openStudents={openStudents} s={s} />;
  return <View style={s.surfaceCard}>
    <View style={s.surfaceHeader}><View style={[s.smallIcon, { backgroundColor: palette.iconTealBg }]}><CampusIcon name="attendance" size={20} color={palette.success} /></View><View style={s.headingCopy}><Text style={s.sectionTitle}>{t(language, 'Présences et retards')}</Text><Text style={s.meta}>{student.first_name} {student.last_name}</Text></View></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.monthSelector}>{months.map(key => <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: key === month }} onPress={() => onMonthChange(key)} style={[s.monthChip, key === month && s.monthChipActive]}><Text style={[s.monthText, key === month && s.monthTextActive]}>{formatMonth(key, language)}</Text></Pressable>)}</ScrollView>
    <View style={s.statsGrid}>{([['Présences', tally.present, 'success'], ['Absences', tally.absent, 'danger'], ['Retards', tally.late, 'warning'], ['Justifiées', tally.justified, 'info']] as const).map(([label, value, tone]) => <View key={label} style={s.statCard}><View style={s.statLabelRow}><View style={[s.statDot, { backgroundColor: tone === 'success' ? '#35A579' : tone === 'danger' ? '#D65E69' : tone === 'warning' ? '#D79B32' : '#4285D4' }]} /><Text style={s.statLabel}>{t(language, label)}</Text></View><Text style={s.statValue}>{tally.recognized ? value : '—'}</Text></View>)}</View>
    {items.map((item, index) => <View key={`${item.date}-${item.slot}-${index}`} style={s.eventCard}><View style={[s.eventIcon, { backgroundColor: item.justified ? palette.iconBlueBg : palette.iconAmberBg }]}><CampusIcon name="attendance" size={18} color={item.justified ? palette.accent : palette.warning} /></View><View style={s.eventCopy}><Text style={s.eventTitle}>{translateAttendance(item.status, language)} · {item.slot}</Text><Text style={s.eventMeta}>{formatDate(item.date, language)}{item.justified ? ` · ${t(language, 'Justifiée')}` : ''}{item.reason ? ` · ${item.reason}` : ''}</Text></View></View>)}
    {!items.length && loading ? <SkeletonRows count={4} variant="attendance" /> : null}{!items.length && !loading && !error ? <EmptyState icon="attendance" title="Aucune donnée de présence pour ce mois." description="Aucun événement n’a été retourné pour la période sélectionnée." /> : null}{error ? <RetryCard message={t(language, 'Impossible de charger les présences.')} onRetry={onRetry} s={s} /> : null}
  </View>;
}

function GradesView({ student, items, loading, error, onRetry, openStudents, s, darkMode }: { student: ApiStudent | null; items: GradeItem[]; loading: boolean; error: boolean; onRetry: () => void; openStudents: () => void; s: ReturnType<typeof createSchoolStyles>; darkMode: boolean }) {
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const grouped = useMemo(() => {
    const map = new Map<string, GradeItem[]>();
    items.forEach(item => { const key = item.item.subject ?? t(language, 'Matière non précisée'); map.set(key, [...(map.get(key) ?? []), item]); });
    return [...map.entries()];
  }, [items, language]);
  if (!student) return <SelectStudent openStudents={openStudents} s={s} />;
  return <View style={s.surfaceCard}>
    <View style={s.surfaceHeader}><View style={[s.smallIcon, { backgroundColor: palette.iconAmberBg }]}><CampusIcon name="grades" size={20} color={palette.warning} /></View><View style={s.headingCopy}><Text style={s.sectionTitle}>{t(language, 'Notes et résultats')}</Text><Text style={s.meta}>{student.first_name} {student.last_name} · {items.length} {t(language, 'évaluations publiées')}</Text></View></View>
    {grouped.map(([subject, entries]) => <View key={subject} style={s.gradeGroup}><Text style={s.gradeSubject}>{subject}</Text>{entries.map(item => <View key={item.id} style={s.eventCard}><View style={s.eventCopy}><Text style={s.eventTitle}>{item.item.title}</Text><Text style={s.eventMeta}>{item.item.assessment_type ? `${t(language, item.item.assessment_type)} · ` : ''}{item.item.due_on ? formatDate(item.item.due_on, language) : t(language, 'Date indisponible')}{item.comment ? ` · ${item.comment}` : ''}</Text></View><View style={s.scorePill}><Text style={s.scoreText}>{item.score === null ? '—' : `${item.score}/${item.item.scale}`}</Text></View></View>)}</View>)}
    {!items.length && loading ? <SkeletonRows count={4} variant="grade" /> : null}{!items.length && !loading && !error ? <EmptyState icon="grades" title="Aucune note publiée pour cet élève." description="Les résultats apparaîtront ici après leur publication par l’établissement." /> : null}{error ? <RetryCard message={t(language, 'Impossible de charger les résultats.')} onRetry={onRetry} s={s} /> : null}
  </View>;
}

function SelectStudent({ openStudents, s }: { openStudents: () => void; s: ReturnType<typeof createSchoolStyles> }) {
  const language = useLanguage();
  return <View style={s.surfaceCard}><EmptyState icon="children" title="Choisissez un enfant" description="Sélectionnez un profil depuis la carte Vie scolaire pour afficher ces informations." /><Pressable accessibilityRole="button" onPress={openStudents} style={s.retry}><Text style={s.retryText}>{t(language, 'Ouvrir la liste des élèves')}</Text></Pressable></View>;
}

function availableMonths(startsOn: string, endsOn: string) {
  if (!startsOn || !endsOn) return [];
  const [startYear, startMonth] = startsOn.slice(0, 7).split('-').map(Number);
  const [endYear, endMonth] = endsOn.slice(0, 7).split('-').map(Number);
  if (!startYear || !startMonth || !endYear || !endMonth) return [];
  const start = new Date(startYear, startMonth - 1, 1);
  const now = new Date();
  const academicEnd = new Date(endYear, endMonth - 1, 1);
  const end = now < academicEnd ? new Date(now.getFullYear(), now.getMonth(), 1) : academicEnd;
  const result: string[] = [];
  for (let date = start; date <= end && result.length < 16; date = new Date(date.getFullYear(), date.getMonth() + 1, 1)) result.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  return result.reverse();
}
function formatMonth(key: string, language: Language) { const [year, month] = key.split('-').map(Number); return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'fr-FR', { month: 'short', year: '2-digit' }).format(new Date(year, month - 1, 1)); }
function formatDate(value: string, language: Language) { const date = new Date(`${value.slice(0, 10)}T12:00:00`); return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date); }
function translateAttendance(value: string, language: Language) { const normalized = value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); if (normalized.includes('absent')) return t(language, 'Absent'); if (normalized.includes('present')) return t(language, 'Présent'); if (normalized.includes('retard') || normalized.includes('late')) return t(language, 'En retard'); return value; }
