import React, { useEffect, useMemo } from 'react';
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
import { SkeletonFadeIn, SkeletonRows } from '@/components/Shared';
import { SchoolProfileCard } from '@/components/SchoolProfileCard';
import { SchoolProfileState } from '@/components/SchoolProfileState';
import { filterTimetableForStudent } from '@/shared/utils/filterTimetableForStudent';
import type { MobileAccountProfile } from '@/shared/utils/accountRoles';
import { MessagesScreen } from './MessagesScreen';
import { SchoolServicesGrid } from '../components/SchoolServiceCard';
import type { SchoolService } from '../components/SchoolServiceCard';
import { TimetableScreen } from '../components/TimetableScreen';
import { createSchoolStyles } from '../components/school.styles';
import { MOBILE_FEATURES } from '@/config/app';

type Props = {
  page: SchoolPage; loading: boolean; hasError?: boolean; errorMessage?: string; setPage: (value: SchoolPage) => void;
  openStudents: () => void; students: ApiStudent[]; studentTotal: number; studentsLoading: boolean; studentsResolved: boolean; studentsError: boolean; canLoadMoreStudents?: boolean; studentsMoreLoading?: boolean; loadMoreStudents?: () => void;
  onStudentSelect: (student: ApiStudent) => void; timetable: TimetableItem[]; messages: MessageItem[];
  unreadMessagesCount: number; messageCanLoadMore: boolean; messagesMoreLoading: boolean; loadMoreMessages: () => void;
  attendance: AttendanceItem[]; grades: GradeItem[]; transport: TransportItem[]; selectedStudent: ApiStudent | null;
  canViewTransport: boolean; month: string; onMonthChange: (month: string) => void; yearName: string; yearStartsOn: string; yearEndsOn: string; schoolName?: string;
  darkMode?: boolean; isStudentAccount?: boolean; messagesError?: string; messagesRefreshing?: boolean; refreshMessages?: () => void; retryMessages?: () => void;
  profileType?: MobileAccountProfile; schoolYearAvailable?: boolean; studentErrorMessage?: string; studentAvatarUrl?: string | null;
  messagesFilter?: 'all' | 'unread'; changeMessagesFilter?: (filter: 'all' | 'unread') => void; onRetry?: () => void;
};

export function SchoolScreen(props: Props) {
  const { page, loading, hasError = false, setPage, openStudents, students, studentTotal, studentsLoading, onStudentSelect,
    timetable, messages, unreadMessagesCount, messageCanLoadMore, messagesMoreLoading, loadMoreMessages, attendance, grades,
    transport, selectedStudent, canViewTransport, month, onMonthChange, yearName, yearStartsOn, yearEndsOn, schoolName = '', darkMode = false, isStudentAccount = false, profileType, schoolYearAvailable = true, studentsResolved = true, studentsError = false,
    messagesError, messagesRefreshing = false, refreshMessages = () => undefined, retryMessages = () => undefined,
    messagesFilter = 'all', changeMessagesFilter = () => undefined, onRetry = () => undefined } = props;
  const language = useLanguage();
  const accountProfile = profileType ?? (isStudentAccount ? 'student' : 'parent');
  const palette = getSchoolPalette(darkMode);
  const s = useMemo(() => createSchoolStyles(palette), [darkMode]);
  const studentTimetable = useMemo(() => filterTimetableForStudent(timetable, selectedStudent), [timetable, selectedStudent]);
  useEffect(() => { if (page === 'learning' && !MOBILE_FEATURES.grades) setPage('home'); }, [page, setPage]);
  const pageName = page === 'home' ? t(language, 'Vie scolaire') : page === 'timetable' ? t(language, 'Emploi du temps') : page === 'attendance' ? t(language, 'Présences et retards') : page === 'learning' ? t(language, 'Notes et résultats') : page === 'transport' ? t(language, 'Transport scolaire') : t(language, 'Messages');
  if (accountProfile === 'unsupported') return <View style={s.screen}><SchoolProfileState kind="unsupported" darkMode={darkMode} /></View>;
  if (page === 'learning' && !MOBILE_FEATURES.grades) return null;
  if (page === 'messages') return <MessagesScreen messages={messages} unreadCount={unreadMessagesCount} schoolName={schoolName} loading={loading} error={messagesError} refreshing={messagesRefreshing} canLoadMore={messageCanLoadMore} moreLoading={messagesMoreLoading} darkMode={darkMode} onRefresh={refreshMessages} onRetry={retryMessages} onLoadMore={loadMoreMessages} filter={messagesFilter} filtering={loading} onFilterChange={changeMessagesFilter} />;

  const services: SchoolService[] = page === 'home' ? [
    { key: 'timetable', icon: 'calendar', title: 'Emploi du temps', description: 'Cours et horaires de la semaine', onPress: () => setPage('timetable') },
    { key: 'attendance', icon: 'attendance', title: 'Présences et retards', description: selectedStudent ? `${selectedStudent.first_name} ${selectedStudent.last_name}` : t(language, 'Suivi du profil scolaire'), onPress: () => setPage('attendance') },
    ...(canViewTransport ? [{ key: 'transport', icon: 'transport' as const, title: 'Transport scolaire', description: `${transport.length} ${t(language, 'élèves actifs')}`, onPress: () => setPage('transport') }] : []),
  ] : [];

  return <View style={s.screen}>
    {page === 'home' ? <View style={s.pageHeading}>
      <View style={s.headingCopy}><Text style={s.title}>{pageName}</Text><Text style={s.subtitle}>{t(language, isStudentAccount ? 'Suivez votre parcours scolaire.' : 'Retrouvez ici le suivi scolaire de vos enfants.')}</Text></View>
      <View style={s.headingIcon}><CampusIcon name="schoolLife" size={24} color={palette.accent} /></View>
    </View> : null}

    {page === 'home' ? <>
      {!schoolYearAvailable ? <View style={s.surfaceCard}><SchoolProfileState kind="no-academic-year" darkMode={darkMode} /></View>
          : studentsError ? <View style={s.surfaceCard}><SchoolProfileState kind="error" darkMode={darkMode} errorMessage={props.studentErrorMessage ?? props.errorMessage} onRetry={onRetry} /></View>
            : !studentsResolved ? <SchoolProfileCard student={null} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading onSelect={onStudentSelect} onViewAll={openStudents} />
              : accountProfile === 'student'
                ? studentTotal === 1
                  ? <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} schoolName={schoolName} avatarUrl={props.studentAvatarUrl} variant="student" darkMode={darkMode} loading={!selectedStudent || studentsLoading} onSelect={onStudentSelect} onViewAll={openStudents} />
                  : <View style={s.surfaceCard}><SchoolProfileState kind={studentTotal === 0 ? 'student-empty' : 'student-ambiguous'} darkMode={darkMode} /></View>
                : studentTotal === 0
                  ? <View style={s.surfaceCard}><SchoolProfileState kind="parent-empty" darkMode={darkMode} /></View>
                  : <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading || !studentsResolved} onSelect={onStudentSelect} onViewAll={openStudents} />}
      <SectionTitle title="Services scolaires" subtitle="Accédez aux informations essentielles" s={s} />
      <SchoolServicesGrid items={services} styles={s} darkMode={darkMode} />
      {hasError && !studentsError ? <RetryCard message={props.errorMessage ?? t(language, 'Impossible de charger les données scolaires.')} onRetry={onRetry} s={s} /> : null}
      {selectedStudent ? <SchoolHighlights student={selectedStudent} timetable={studentTimetable} attendance={attendance} loading={loading} hasError={hasError} setPage={setPage} darkMode={darkMode} s={s} /> : null}
    </> : null}

    {page === 'timetable' && accountProfile === 'parent' && studentTotal > 1 ? <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading || !studentsResolved} onSelect={onStudentSelect} onViewAll={openStudents} /> : null}
    {page === 'timetable' ? <TimetableScreen items={studentTimetable} isStudentAccount={accountProfile === 'student'} student={selectedStudent} students={students} studentTotal={studentTotal} studentsReady={studentsResolved} studentLoadError={studentsError} canLoadMoreStudents={props.canLoadMoreStudents} loadingMoreStudents={props.studentsMoreLoading} onLoadMoreStudents={props.loadMoreStudents} onStudentSelect={onStudentSelect} yearStartsOn={yearStartsOn} yearEndsOn={yearEndsOn} loading={loading} error={hasError} errorMessage={props.errorMessage} onRetry={onRetry} darkMode={darkMode} schoolYearAvailable={schoolYearAvailable} /> : null}
    {page === 'attendance' && accountProfile === 'parent' && studentTotal > 1 ? <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading || !studentsResolved} onSelect={onStudentSelect} onViewAll={openStudents} /> : null}
    {page === 'attendance' ? <AttendanceView student={selectedStudent} items={attendance} month={month} yearStartsOn={yearStartsOn} yearEndsOn={yearEndsOn} onMonthChange={onMonthChange} loading={loading} error={hasError} onRetry={onRetry} studentLoading={schoolYearAvailable && (!studentsResolved && !studentsError || studentsResolved && studentTotal > 0 && !selectedStudent)} studentError={studentsError} studentErrorMessage={props.studentErrorMessage ?? props.errorMessage} profileType={accountProfile} studentTotal={studentTotal} schoolYearAvailable={schoolYearAvailable} s={s} darkMode={darkMode} /> : null}
    {page === 'learning' && MOBILE_FEATURES.grades && accountProfile === 'parent' && studentTotal > 1 ? <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading || !studentsResolved} onSelect={onStudentSelect} onViewAll={openStudents} /> : null}
    {page === 'learning' && MOBILE_FEATURES.grades ? <GradesView student={selectedStudent} items={grades} loading={loading} error={hasError} onRetry={onRetry} studentLoading={schoolYearAvailable && (!studentsResolved && !studentsError || studentsResolved && studentTotal > 0 && !selectedStudent)} studentError={studentsError} studentErrorMessage={props.studentErrorMessage ?? props.errorMessage} profileType={accountProfile} studentTotal={studentTotal} schoolYearAvailable={schoolYearAvailable} s={s} darkMode={darkMode} /> : null}
    {page === 'transport' ? canViewTransport ? <View style={s.surfaceCard}>
      <View style={s.surfaceHeader}><View style={s.smallIcon}><CampusIcon name="transport" size={19} color={palette.accent} /></View><View style={s.headingCopy}><Text style={s.sectionTitle}>{t(language, 'Transport scolaire')}</Text><Text style={s.meta}>{month}</Text></View></View>
      {transport.length ? <SkeletonFadeIn>{transport.map(row => <View key={row.enrollment_id} style={s.eventCard}><View style={[s.eventIcon, { backgroundColor: palette.iconBlueBg }]}><CampusIcon name="transport" size={18} color={palette.accent} /></View><View style={s.eventCopy}><Text style={s.eventTitle}>{row.student.name}</Text><Text style={s.eventMeta}>{row.classroom ?? t(language, 'Classe non définie')} · {row.route ?? t(language, 'Circuit non affecté')}{row.stop ? ` · ${row.stop}` : ''}</Text></View><Text style={s.meta}>{row.monthly_tariff_cents === null ? '—' : money(row.monthly_tariff_cents)}</Text></View>)}</SkeletonFadeIn> : null}
      {!transport.length && loading && !hasError ? <SkeletonRows count={4} variant="student" /> : null}{!transport.length && !loading && !hasError ? <EmptyState icon="transport" title="Aucun élève avec transport actif pour ce mois." /> : null}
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

function SchoolHighlights({ student, timetable, attendance, loading, hasError, setPage, darkMode, s }: { student: ApiStudent; timetable: TimetableItem[]; attendance: AttendanceItem[]; loading: boolean; hasError: boolean; setPage: (page: SchoolPage) => void; darkMode: boolean; s: ReturnType<typeof createSchoolStyles> }) {
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const latestAttendance = attendance[0];
  const today = new Date().getDay() || 7;
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const upcomingClasses = timetable.map(item => {
    let daysUntil = (item.weekday - today + 7) % 7;
    if (daysUntil === 0 && item.starts_at.slice(0, 5) < currentTime) daysUntil = 7;
    return { item, daysUntil };
  }).sort((a, b) => a.daysUntil - b.daysUntil || a.item.starts_at.localeCompare(b.item.starts_at)).slice(0, 3).map(value => value.item);
  return <View style={s.highlightGroup}>
    <SectionTitle title="Emploi du temps de la semaine" subtitle={`${student.first_name} ${student.last_name}`} s={s} />
    {upcomingClasses.length ? <SkeletonFadeIn>{upcomingClasses.map((item, index) => <Highlight key={`${item.id}-${index}`} icon="calendar" title={item.subject ?? 'Cours'} meta={`${t(language, weekdayName(item.weekday))} · ${item.starts_at.slice(0, 5)}–${item.ends_at.slice(0, 5)} · ${item.classroom.name}`} onPress={() => setPage('timetable')} s={s} palette={palette} />)}</SkeletonFadeIn> : null}
    {!upcomingClasses.length && loading && !hasError ? <SkeletonRows count={2} variant="course" /> : null}
    {!upcomingClasses.length && !loading && !hasError ? <EmptyState icon="calendar" title="Aucun cours à afficher" description="Les cours publiés apparaîtront ici." /> : null}
    {latestAttendance ? <><SectionTitle title="Dernier suivi d’assiduité" subtitle={`${student.first_name} ${student.last_name}`} s={s} /><Highlight icon="attendance" title={translateAttendance(latestAttendance.status, language)} meta={`${formatDate(latestAttendance.date, language)} · ${latestAttendance.slot}${latestAttendance.justified ? ` · ${t(language, 'Justifiée')}` : ''}`} onPress={() => setPage('attendance')} s={s} palette={palette} /></> : null}
  </View>;
}
function Highlight({ icon, title, meta, onPress, s, palette }: { icon: 'calendar' | 'attendance' | 'grades'; title: string; meta: string; onPress: () => void; s: ReturnType<typeof createSchoolStyles>; palette: ReturnType<typeof getSchoolPalette> }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.eventCard, pressed && { opacity: 0.8 }]}><View style={[s.eventIcon, { backgroundColor: icon === 'attendance' ? palette.iconTealBg : icon === 'grades' ? palette.iconAmberBg : palette.iconBlueBg }]}><CampusIcon name={icon} size={18} color={icon === 'attendance' ? palette.success : icon === 'grades' ? palette.warning : palette.accent} /></View><View style={s.eventCopy}><Text style={s.eventTitle} numberOfLines={1}>{title}</Text><Text style={s.eventMeta} numberOfLines={2}>{meta}</Text></View><CampusIcon name="chevron" size={17} color={palette.muted} /></Pressable>;
}

function AttendanceView({ student, items, month, yearStartsOn, yearEndsOn, onMonthChange, loading, error, onRetry, studentLoading, studentError, studentErrorMessage, profileType, studentTotal, schoolYearAvailable, s, darkMode }: { student: ApiStudent | null; items: AttendanceItem[]; month: string; yearStartsOn: string; yearEndsOn: string; onMonthChange: (month: string) => void; loading: boolean; error: boolean; onRetry: () => void; studentLoading: boolean; studentError: boolean; studentErrorMessage?: string; profileType: MobileAccountProfile; studentTotal: number; schoolYearAvailable: boolean; s: ReturnType<typeof createSchoolStyles>; darkMode: boolean }) {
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
  if (!student) return <StudentSelectionState loading={studentLoading} error={studentError} errorMessage={studentErrorMessage} onRetry={onRetry} profileType={profileType} total={studentTotal} schoolYearAvailable={schoolYearAvailable} s={s} darkMode={darkMode} />;
  return <View style={s.surfaceCard}>
    <View style={s.surfaceHeader}><View style={[s.smallIcon, { backgroundColor: palette.iconTealBg }]}><CampusIcon name="attendance" size={20} color={palette.success} /></View><View style={s.headingCopy}><Text style={s.sectionTitle}>{t(language, 'Présences et retards')}</Text><Text style={s.meta}>{student.first_name} {student.last_name}</Text></View></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.monthSelector}>{months.map(key => <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: key === month }} onPress={() => onMonthChange(key)} style={[s.monthChip, key === month && s.monthChipActive]}><Text style={[s.monthText, key === month && s.monthTextActive]}>{formatMonth(key, language)}</Text></Pressable>)}</ScrollView>
    <AttendanceCalendar month={month} items={items} language={language} darkMode={darkMode} />
    <View style={s.statsGrid}>{([['Présences', tally.present, 'success'], ['Absences', tally.absent, 'danger'], ['Retards', tally.late, 'warning'], ['Justifiées', tally.justified, 'info']] as const).map(([label, value, tone]) => <View key={label} style={s.statCard}><View style={s.statLabelRow}><View style={[s.statDot, { backgroundColor: tone === 'success' ? palette.attendancePresent : tone === 'danger' ? palette.attendanceAbsent : tone === 'warning' ? palette.attendanceLate : palette.info }]} /><Text style={s.statLabel}>{t(language, label)}</Text></View><Text style={s.statValue}>{tally.recognized ? value : '—'}</Text></View>)}</View>
    {items.length ? <SkeletonFadeIn>{items.map((item, index) => <View key={`${item.date}-${item.slot}-${index}`} style={s.eventCard}><View style={[s.eventIcon, { backgroundColor: item.justified ? palette.iconBlueBg : palette.iconAmberBg }]}><CampusIcon name="attendance" size={18} color={item.justified ? palette.accent : palette.warning} /></View><View style={s.eventCopy}><Text style={s.eventTitle}>{translateAttendance(item.status, language)} · {item.slot}</Text><Text style={s.eventMeta}>{formatDate(item.date, language)}{item.justified ? ` · ${t(language, 'Justifiée')}` : ''}{item.reason ? ` · ${item.reason}` : ''}</Text></View></View>)}</SkeletonFadeIn> : null}
    {!items.length && loading && !error ? <SkeletonRows count={4} variant="attendance" /> : null}{!items.length && !loading && !error ? <EmptyState icon="attendance" title="Aucune donnée de présence pour ce mois." description="Aucun événement n’a été retourné pour la période sélectionnée." /> : null}{error ? <RetryCard message={t(language, 'Impossible de charger les présences.')} onRetry={onRetry} s={s} /> : null}
  </View>;
}

function AttendanceCalendar({ month, items, language, darkMode }: { month: string; items: AttendanceItem[]; language: Language; darkMode: boolean }) {
  const palette = getSchoolPalette(darkMode);
  const [year, monthNumber] = month.split('-').map(Number);
  if (!year || !monthNumber) return null;
  const weekStartsOn = language === 'fr' ? 1 : 0;
  const firstWeekday = new Date(year, monthNumber - 1, 1).getDay();
  const offset = (firstWeekday - weekStartsOn + 7) % 7;
  const dayCount = new Date(year, monthNumber, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: dayCount }, (_, index) => index + 1)];
  const statusByDay = new Map<number, string[]>();
  items.forEach(item => {
    const date = new Date(`${item.date.slice(0, 10)}T12:00:00`);
    if (date.getFullYear() !== year || date.getMonth() !== monthNumber - 1) return;
    const day = date.getDate();
    statusByDay.set(day, [...(statusByDay.get(day) ?? []), item.status]);
  });
  const weekDays = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'fr-FR', { weekday: 'narrow' }).format(new Date(2024, 0, 7 + ((weekStartsOn + index) % 7))));
  const textColor = palette.calendarText;
  const cellColor = palette.calendarCell;
  return <View accessibilityLabel={t(language, 'Calendrier des présences')} style={{ marginTop: 10, marginBottom: 14 }}>
    <Text style={{ color: palette.calendarTitle, fontSize: 14, fontWeight: '700', marginBottom: 8 }}>{formatMonth(month, language)}</Text>
    <View style={{ flexDirection: 'row', marginBottom: 4 }}>{weekDays.map((label, index) => <Text key={`${label}-${index}`} style={{ width: '14.285%', color: textColor, fontSize: 11, fontWeight: '600', textAlign: 'center' }}>{label}</Text>)}</View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{cells.map((day, index) => {
      if (day === null) return <View key={`empty-${index}`} style={{ width: '14.285%', height: 34 }} />;
      const statuses = statusByDay.get(day) ?? [];
      const normalized = statuses.map(status => status.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase());
      const tone = normalized.some(value => value.includes('absent')) ? palette.attendanceAbsent : normalized.some(value => value.includes('retard') || value.includes('late')) ? palette.attendanceLate : normalized.some(value => value.includes('present') || value.includes('presence')) ? palette.attendancePresent : null;
      const dateLabel = new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'long' }).format(new Date(year, monthNumber - 1, day));
      return <View key={day} accessibilityLabel={`${dateLabel}${statuses.length ? ` · ${statuses.join(', ')}` : ''}`} style={{ width: '14.285%', height: 34, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 29, height: 29, borderRadius: 15, backgroundColor: tone ? cellColor : 'transparent', borderWidth: tone ? 1 : 0, borderColor: tone ?? 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: tone ?? textColor, fontSize: 12, fontWeight: tone ? '700' : '400' }}>{day}</Text>
        </View>
      </View>;
    })}</View>
  </View>;
}

function GradesView({ student, items, loading, error, onRetry, studentLoading, studentError, studentErrorMessage, profileType, studentTotal, schoolYearAvailable, s, darkMode }: { student: ApiStudent | null; items: GradeItem[]; loading: boolean; error: boolean; onRetry: () => void; studentLoading: boolean; studentError: boolean; studentErrorMessage?: string; profileType: MobileAccountProfile; studentTotal: number; schoolYearAvailable: boolean; s: ReturnType<typeof createSchoolStyles>; darkMode: boolean }) {
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const grouped = useMemo(() => {
    const map = new Map<string, GradeItem[]>();
    items.forEach(item => { const key = item.item.subject ?? t(language, 'Matière non précisée'); map.set(key, [...(map.get(key) ?? []), item]); });
    return [...map.entries()];
  }, [items, language]);
  if (!student) return <StudentSelectionState loading={studentLoading} error={studentError} errorMessage={studentErrorMessage} onRetry={onRetry} profileType={profileType} total={studentTotal} schoolYearAvailable={schoolYearAvailable} s={s} darkMode={darkMode} />;
  return <View style={s.surfaceCard}>
    <View style={s.surfaceHeader}><View style={[s.smallIcon, { backgroundColor: palette.iconAmberBg }]}><CampusIcon name="grades" size={20} color={palette.warning} /></View><View style={s.headingCopy}><Text style={s.sectionTitle}>{t(language, 'Notes et résultats')}</Text><Text style={s.meta}>{student.first_name} {student.last_name} · {items.length} {t(language, 'évaluations publiées')}</Text></View></View>
    {grouped.length ? <SkeletonFadeIn>{grouped.map(([subject, entries]) => <View key={subject} style={s.gradeGroup}><Text style={s.gradeSubject}>{subject}</Text>{entries.map(item => <View key={item.id} style={s.eventCard}><View style={s.eventCopy}><Text style={s.eventTitle}>{item.item.title}</Text><Text style={s.eventMeta}>{item.item.assessment_type ? `${t(language, item.item.assessment_type)} · ` : ''}{item.item.due_on ? formatDate(item.item.due_on, language) : t(language, 'Date indisponible')}{item.comment ? ` · ${item.comment}` : ''}</Text></View><View style={s.scorePill}><Text style={s.scoreText}>{item.score === null ? '—' : `${item.score}/${item.item.scale}`}</Text></View></View>)}</View>)}</SkeletonFadeIn> : null}
    {!items.length && loading && !error ? <SkeletonRows count={4} variant="grade" /> : null}{!items.length && !loading && !error ? <EmptyState icon="grades" title="Aucune note publiée pour cet élève." description="Les résultats apparaîtront ici après leur publication par l’établissement." /> : null}{error ? <RetryCard message={t(language, 'Impossible de charger les résultats.')} onRetry={onRetry} s={s} /> : null}
  </View>;
}

function StudentSelectionState({ loading, error, errorMessage, onRetry, profileType, total, schoolYearAvailable, s, darkMode }: { loading: boolean; error: boolean; errorMessage?: string; onRetry: () => void; profileType: MobileAccountProfile; total: number; schoolYearAvailable: boolean; s: ReturnType<typeof createSchoolStyles>; darkMode: boolean }) {
  if (loading) return <View style={s.surfaceCard}><SkeletonRows count={3} variant="student" /></View>;
  const kind = error ? 'error' : !schoolYearAvailable ? 'no-academic-year' : profileType === 'student' ? total > 1 ? 'student-ambiguous' : 'student-empty' : 'parent-empty';
  return <View style={s.surfaceCard}><SchoolProfileState kind={kind} darkMode={darkMode} errorMessage={errorMessage} onRetry={error ? onRetry : undefined} /></View>;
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
