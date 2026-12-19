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
import { AppErrorState } from '@/components/FeedbackStates';
import { SkeletonFadeIn, SkeletonRows } from '@/components/Shared';
import { SchoolProfileCard } from '@/components/SchoolProfileCard';
import { SchoolProfileState } from '@/components/SchoolProfileState';
import { filterTimetableForStudent } from '@/shared/utils/filterTimetableForStudent';
import type { MobileAccountProfile } from '@/shared/utils/accountRoles';
import { MessagesScreen } from './MessagesScreen';
import { SchoolServicesGrid } from '../components/SchoolServiceCard';
import type { SchoolService } from '../components/SchoolServiceCard';
import { TimetableScreen } from '../components/TimetableScreen';
import { HomeworkScreen } from '@/features/homework/HomeworkScreen';
import type { HomeworkSummary } from '@/features/homework/homework.types';

import { createSchoolStyles } from '../components/school.styles';
import { attendanceKind, filterAttendance, parseLocalDate, sortAttendanceItems, sortWeeklyTimetableItems, summarizeAttendance } from '../components/timetable.utils';
import { MOBILE_FEATURES } from '@/config/app';

type Props = {
  page: SchoolPage; loading: boolean; hasError?: boolean; errorMessage?: string; setPage: (value: SchoolPage) => void;
  openStudents: () => void; students: ApiStudent[]; studentTotal: number; studentsLoading: boolean; studentsResolved: boolean; studentsError: boolean; canLoadMoreStudents?: boolean; studentsMoreLoading?: boolean; loadMoreStudents?: () => void;
  onStudentSelect: (student: ApiStudent) => void; timetable: TimetableItem[]; timetableLoading?: boolean; timetableHasResolved?: boolean; timetableError?: string; onRetryTimetable?: () => void; dataScopeKey?: string; messages: MessageItem[];
  unreadMessagesCount: number; messageCanLoadMore: boolean; messagesMoreLoading: boolean; loadMoreMessages: () => void;
  attendance: AttendanceItem[]; attendanceLoading?: boolean; attendanceHasResolved?: boolean; attendanceError?: string; onRetryAttendance?: () => void; grades: GradeItem[]; transport: TransportItem[]; selectedStudent: ApiStudent | null;
  canViewTransport: boolean; transportLoading?: boolean; transportHasResolved?: boolean; transportError?: string; transportMonth?: string; onRetryTransport?: () => void; month: string; onMonthChange: (month: string) => void; yearName: string; yearStartsOn: string; yearEndsOn: string; schoolName?: string;
  darkMode: boolean; isStudentAccount?: boolean; messagesError?: string; messagesRefreshing?: boolean; refreshMessages?: () => void; retryMessages?: () => void;
  profileType?: MobileAccountProfile; schoolYearAvailable?: boolean; studentErrorMessage?: string; studentAvatarUrl?: string | null;
  messagesFilter?: 'all' | 'unread'; changeMessagesFilter?: (filter: 'all' | 'unread') => void; onRetry?: () => void;
  serverUrl?: string; schoolId?: string; yearId?: string; token?: string; homeworkScopeKey?: string; homeworkDetailId?: string | null; canWriteHomework?: boolean;
  onHomeworkOpenDetail?: (id: string) => void; onHomeworkUnauthorized?: () => void; onHomeworkStudentSelect?: (student: ApiStudent) => void;
  homeworkSummary?: HomeworkSummary | null; homeworkSummaryLoading?: boolean; homeworkSummaryError?: string; onRetryHomeworkSummary?: () => void; onRefreshHomeworkSummary?: () => void; homeworkListVisibleBehindDetail?: boolean;
};

export function SchoolScreen(props: Props) {
  const { page, loading, hasError = false, setPage, openStudents, students, studentTotal, studentsLoading, onStudentSelect, timetableLoading = false, timetableHasResolved = false, timetableError = '', onRetryTimetable = () => undefined, dataScopeKey = '', attendanceLoading = false, attendanceHasResolved = false, attendanceError = '', onRetryAttendance = () => undefined,
    timetable, messages, unreadMessagesCount, messageCanLoadMore, messagesMoreLoading, loadMoreMessages, attendance, grades,
    transport, selectedStudent, canViewTransport, transportLoading = false, transportHasResolved = false, transportError = '', transportMonth = '', onRetryTransport = () => undefined, month, onMonthChange, yearName, yearStartsOn, yearEndsOn, schoolName = '', darkMode, isStudentAccount = false, profileType, schoolYearAvailable = true, studentsResolved = true, studentsError = false,
    messagesError, messagesRefreshing = false, refreshMessages = () => undefined, retryMessages = () => undefined,
    messagesFilter = 'all', changeMessagesFilter = () => undefined, onRetry = () => undefined } = props;
  const language = useLanguage();
  const accountProfile = profileType ?? (isStudentAccount ? 'student' : 'parent');
  const palette = getSchoolPalette(darkMode);
  const s = useMemo(() => createSchoolStyles(palette), [darkMode]);
  const studentTimetable = useMemo(() => filterTimetableForStudent(timetable, selectedStudent), [timetable, selectedStudent]);
  useEffect(() => { if (page === 'learning' && !MOBILE_FEATURES.grades || (page === 'homework' || page === 'homeworkDetail') && !MOBILE_FEATURES.homework) setPage('home'); }, [page, setPage]);
  const pageName = page === 'home' ? t(language, 'Vie scolaire') : page === 'timetable' ? t(language, 'Emploi du temps') : page === 'attendance' ? t(language, 'Présences et retards') : page === 'learning' ? t(language, 'Notes et résultats') : page === 'homework' ? t(language, 'Exercices et devoirs') : page === 'homeworkDetail' ? t(language, 'Détail du devoir') : page === 'transport' ? t(language, 'Transport scolaire') : t(language, 'Messages');
  if (accountProfile === 'unsupported') return <View style={s.screen}><SchoolProfileState kind="unsupported" darkMode={darkMode} /></View>;
  if (page === 'learning' && !MOBILE_FEATURES.grades) return null;
  if (page === 'messages') return <MessagesScreen messages={messages} unreadCount={unreadMessagesCount} schoolName={schoolName} loading={loading} error={messagesError} refreshing={messagesRefreshing} canLoadMore={messageCanLoadMore} moreLoading={messagesMoreLoading} darkMode={darkMode} onRefresh={refreshMessages} onRetry={retryMessages} onLoadMore={loadMoreMessages} filter={messagesFilter} filtering={loading} onFilterChange={changeMessagesFilter} />;

  const services: SchoolService[] = page === 'home' ? [
    { key: 'timetable', icon: 'calendar', title: 'Emploi du temps', description: 'Cours et horaires de la semaine', onPress: () => setPage('timetable') },
    { key: 'attendance', icon: 'attendance', title: 'Présences et retards', description: selectedStudent ? `${selectedStudent.first_name} ${selectedStudent.last_name}` : t(language, 'Suivi du profil scolaire'), onPress: () => setPage('attendance') },
    ...(MOBILE_FEATURES.homework ? [{ key: 'homework', icon: 'grades' as const, title: 'Exercices et devoirs', description: 'Consignes et échéances scolaires', onPress: () => setPage('homework') }] : []),
    ...(canViewTransport ? [{ key: 'transport', icon: 'transport' as const, title: 'Transport scolaire', description: `${transport.length} ${t(language, 'élèves actifs')}`, onPress: () => setPage('transport') }] : []),
  ] : [];

  return <View style={s.screen}>
    {page === 'home' ? <View style={s.pageHeading}>
      <View style={s.headingCopy}><Text style={s.title}>{pageName}</Text><Text style={s.subtitle}>{t(language, isStudentAccount ? 'Suivez votre parcours scolaire.' : 'Retrouvez ici le suivi scolaire de vos enfants.')}</Text></View>
      <View style={s.headingIcon}><CampusIcon name="schoolLife" size={24} color={palette.accent} /></View>
    </View> : null}

    {(page === 'homework' || page === 'homeworkDetail') && MOBILE_FEATURES.homework ? <>
      {accountProfile === 'parent' && studentTotal > 1 ? <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading || !studentsResolved} onSelect={props.onHomeworkStudentSelect ?? onStudentSelect} onViewAll={openStudents} /> : null}
      <HomeworkScreen serverUrl={props.serverUrl ?? ''} schoolId={props.schoolId ?? ''} enrollmentId={selectedStudent?.enrollment_id ?? ''} yearId={props.yearId ?? ''} yearName={yearName} token={props.token ?? ''} student={selectedStudent} studentTotal={studentTotal} studentsResolved={studentsResolved} studentsError={studentsError} studentsErrorMessage={props.studentErrorMessage} schoolYearAvailable={schoolYearAvailable} profileType={accountProfile} scopeKey={props.homeworkScopeKey ?? ''} detailId={page === 'homeworkDetail' ? props.homeworkDetailId ?? null : null} darkMode={darkMode} canWriteProgress={props.canWriteHomework ?? false} onUnauthorized={props.onHomeworkUnauthorized ?? onRetry} onOpenDetail={props.onHomeworkOpenDetail ?? (() => undefined)} onRetryStudents={onRetry} summary={props.homeworkSummary ?? null} summaryLoading={props.homeworkSummaryLoading ?? false} summaryError={props.homeworkSummaryError} onRetrySummary={props.onRetryHomeworkSummary ?? onRetry} onRefreshSummary={props.onRefreshHomeworkSummary ?? onRetry} loadListWhileDetail={props.homeworkListVisibleBehindDetail ?? false} />
    </> : null}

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
      {hasError && !studentsError ? <RetryCard message={props.errorMessage ?? t(language, 'Impossible de charger les données scolaires.')} onRetry={onRetry} darkMode={darkMode} /> : null}
      {selectedStudent ? <SchoolHighlights student={selectedStudent} timetable={studentTimetable} attendance={attendance} loading={timetableLoading} hasError={Boolean(timetableError)} setPage={setPage} darkMode={darkMode} s={s} /> : null}
    </> : null}

    {['timetable', 'attendance', 'homework', 'homeworkDetail'].includes(page) ? <RelatedSectionsNavigation page={page} setPage={setPage} showHomework={MOBILE_FEATURES.homework} darkMode={darkMode} /> : null}

    {page === 'timetable' && (accountProfile === 'parent' && studentTotal > 1 || selectedStudent && studentTotal > 0 || !studentsResolved) ? <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading || !studentsResolved} onSelect={onStudentSelect} onViewAll={openStudents} variant={accountProfile === 'student' ? 'student' : undefined} schoolName={schoolName} avatarUrl={props.studentAvatarUrl} /> : null}
    {page === 'timetable' ? <TimetableScreen items={studentTimetable} isStudentAccount={accountProfile === 'student'} studentTotal={studentTotal} studentsReady={studentsResolved} studentLoadError={studentsError} hasSelectedStudent={Boolean(selectedStudent)} loading={timetableLoading} error={Boolean(timetableError)} hasResolved={timetableHasResolved} errorMessage={timetableError} onRetry={onRetryTimetable} onRetryStudents={onRetry} darkMode={darkMode} schoolYearAvailable={schoolYearAvailable} scopeKey={[dataScopeKey, selectedStudent?.enrollment_id ?? ''].join(':')} /> : null}
    {page === 'attendance' && (accountProfile === 'parent' && studentTotal > 1 || selectedStudent && studentTotal > 0 || !studentsResolved) ? <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading || !studentsResolved} onSelect={onStudentSelect} onViewAll={openStudents} variant={accountProfile === 'student' ? 'student' : undefined} schoolName={schoolName} avatarUrl={props.studentAvatarUrl} /> : null}
    {page === 'attendance' ? <AttendanceView key={[selectedStudent?.enrollment_id ?? '', month, yearStartsOn, yearEndsOn].join(':')} student={selectedStudent} items={attendance} month={month} yearStartsOn={yearStartsOn} yearEndsOn={yearEndsOn} onMonthChange={onMonthChange} loading={attendanceLoading} hasResolved={attendanceHasResolved} error={Boolean(attendanceError)} errorMessage={attendanceError} onRetry={onRetryAttendance} onRetryStudents={onRetry} studentLoading={schoolYearAvailable && (!studentsResolved && !studentsError || studentsResolved && studentTotal > 0 && !selectedStudent)} studentError={studentsError} studentErrorMessage={props.studentErrorMessage ?? props.errorMessage} profileType={accountProfile} studentTotal={studentTotal} schoolYearAvailable={schoolYearAvailable} s={s} darkMode={darkMode} /> : null}
    {page === 'learning' && MOBILE_FEATURES.grades && accountProfile === 'parent' && studentTotal > 1 ? <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading || !studentsResolved} onSelect={onStudentSelect} onViewAll={openStudents} /> : null}
    {page === 'learning' && MOBILE_FEATURES.grades ? <GradesView student={selectedStudent} items={grades} loading={loading} error={hasError} onRetry={onRetry} studentLoading={schoolYearAvailable && (!studentsResolved && !studentsError || studentsResolved && studentTotal > 0 && !selectedStudent)} studentError={studentsError} studentErrorMessage={props.studentErrorMessage ?? props.errorMessage} profileType={accountProfile} studentTotal={studentTotal} schoolYearAvailable={schoolYearAvailable} s={s} darkMode={darkMode} /> : null}
    {page === 'transport' ? canViewTransport ? <View style={s.surfaceCard}>
      <View style={s.surfaceHeader}><View style={s.smallIcon}><CampusIcon name="transport" size={19} color={palette.accent} /></View><View style={s.headingCopy}><Text style={s.sectionTitle}>{t(language, 'Transport scolaire')}</Text><Text style={s.meta}>{transportMonth || month}</Text></View></View>
      {transport.length ? <SkeletonFadeIn>{transport.map(row => <View key={row.enrollment_id} style={s.eventCard}><View style={[s.eventIcon, { backgroundColor: palette.iconBlueBg }]}><CampusIcon name="transport" size={18} color={palette.accent} /></View><View style={s.eventCopy}><Text style={s.eventTitle}>{row.student.name}</Text><Text style={s.eventMeta}>{row.classroom ?? t(language, 'Classe non définie')} · {row.route ?? t(language, 'Circuit non affecté')}{row.stop ? ` · ${row.stop}` : ''}</Text></View><Text style={s.meta}>{row.monthly_tariff_cents === null ? '—' : money(row.monthly_tariff_cents)}</Text></View>)}</SkeletonFadeIn> : null}
      {!transport.length && !transportHasResolved && transportLoading && !transportError ? <SkeletonRows count={4} variant="student" /> : null}{!transport.length && transportHasResolved ? <EmptyState icon="transport" title="Aucun élève avec transport actif pour ce mois." /> : null}
      {transportError ? <RetryCard message={transportError} onRetry={onRetryTransport} darkMode={darkMode} /> : null}
    </View> : <View style={s.surfaceCard}><EmptyState icon="shield" title="Accès indisponible" description="Votre compte ne dispose pas de l’autorisation de consulter le transport." /></View> : null}
  </View>;
}

function RelatedSectionsNavigation({ page, setPage, showHomework, darkMode }: { page: SchoolPage; setPage: (page: SchoolPage) => void; showHomework: boolean; darkMode: boolean }) {
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const items: { route: SchoolPage; label: string; icon: 'schoolLife' | 'calendar' | 'attendance' | 'grades' }[] = [
    { route: 'home', label: 'Vie scolaire', icon: 'schoolLife' },
    { route: 'timetable', label: 'Emploi du temps', icon: 'calendar' },
    { route: 'attendance', label: 'Présences et retards', icon: 'attendance' },
    ...(showHomework ? [{ route: 'homework' as const, label: 'Exercices et devoirs', icon: 'grades' as const }] : []),
  ];
  const activeRoute = page === 'homeworkDetail' ? 'homework' : page;

  return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8, paddingVertical: 2 }} accessibilityLabel={t(language, 'Navigation scolaire')}>
    {items.map(item => {
      const selected = item.route === activeRoute;
      return <Pressable key={item.route} accessibilityRole="button" accessibilityLabel={t(language, item.label)} accessibilityState={{ selected }} onPress={() => setPage(item.route)} style={({ pressed }) => ({ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1, borderColor: selected ? palette.accent : palette.controlBorder, backgroundColor: selected ? palette.accent : palette.surface, opacity: pressed ? 0.78 : 1 })}>
        <CampusIcon name={item.icon} size={17} color={selected ? palette.onAccent : palette.muted} />
        <Text style={{ color: selected ? palette.onAccent : palette.muted, fontSize: 12, fontWeight: selected ? '800' : '700' }}>{t(language, item.label)}</Text>
      </Pressable>;
    })}
  </ScrollView>;
}

function SectionTitle({ title, subtitle, s }: { title: string; subtitle: string; s: ReturnType<typeof createSchoolStyles> }) {
  return <View style={s.sectionHeading}><View><Text style={s.sectionTitle}>{title}</Text><Text style={s.sectionSubtitle}>{subtitle}</Text></View></View>;
}
function RetryCard({ message, onRetry, darkMode }: { message: string; onRetry: () => void; darkMode: boolean }) {
  return <AppErrorState title="Une erreur est survenue." description={message} onRetry={onRetry} darkMode={darkMode} compact />;
}
function SchoolHighlights({ student, timetable, attendance, loading, hasError, setPage, darkMode, s }: { student: ApiStudent; timetable: TimetableItem[]; attendance: AttendanceItem[]; loading: boolean; hasError: boolean; setPage: (page: SchoolPage) => void; darkMode: boolean; s: ReturnType<typeof createSchoolStyles> }) {
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const latestAttendance = sortAttendanceItems(attendance)[0];
  const sortedWeeklyClasses = useMemo(() => sortWeeklyTimetableItems(timetable).slice(0, 3), [timetable]);

  return <View style={s.highlightGroup}>
    <SectionTitle title="Emploi du temps de la semaine" subtitle={`${student.first_name} ${student.last_name}`} s={s} />
    {sortedWeeklyClasses.length ? <SkeletonFadeIn>{sortedWeeklyClasses.map((item, index) => <Highlight key={`${item.id}-${index}`} icon="calendar" title={item.subject ?? 'Cours'} meta={`${t(language, weekdayName(item.weekday))} · ${item.starts_at || '—'}–${item.ends_at || '—'}${item.classroom?.name ? ` · ${item.classroom.name}` : ''}`} onPress={() => setPage('timetable')} s={s} palette={palette} />)}</SkeletonFadeIn> : null}
    {!sortedWeeklyClasses.length && loading && !hasError ? <SkeletonRows count={2} variant="course" /> : null}
    {!sortedWeeklyClasses.length && !loading && !hasError ? <EmptyState icon="calendar" title="Aucun cours à afficher" description="Les cours publiés apparaîtront ici." /> : null}
    {latestAttendance ? <><SectionTitle title="Dernier suivi d’assiduité" subtitle={`${student.first_name} ${student.last_name}`} s={s} /><Highlight icon="attendance" title={translateAttendance(latestAttendance.status, language)} meta={`${formatDate(latestAttendance.date, language)} · ${latestAttendance.slot}${latestAttendance.justified === true ? ` · ${t(language, 'Justifiée')}` : attendanceKind(latestAttendance.status) === 'absence' ? ` · ${t(language, 'Non justifiée')}` : ''}`} onPress={() => setPage('attendance')} s={s} palette={palette} /></> : null}
  </View>;
}function Highlight({ icon, title, meta, onPress, s, palette }: { icon: 'calendar' | 'attendance' | 'grades'; title: string; meta: string; onPress: () => void; s: ReturnType<typeof createSchoolStyles>; palette: ReturnType<typeof getSchoolPalette> }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.eventCard, pressed && { opacity: 0.8 }]}><View style={[s.eventIcon, { backgroundColor: icon === 'attendance' ? palette.iconTealBg : icon === 'grades' ? palette.iconAmberBg : palette.iconBlueBg }]}><CampusIcon name={icon} size={18} color={icon === 'attendance' ? palette.success : icon === 'grades' ? palette.warning : palette.accent} /></View><View style={s.eventCopy}><Text style={s.eventTitle} numberOfLines={1}>{title}</Text><Text style={s.eventMeta} numberOfLines={2}>{meta}</Text></View><CampusIcon name="chevron" size={17} color={palette.muted} /></Pressable>;
}

function AttendanceView({ student, items, month, yearStartsOn, yearEndsOn, onMonthChange, loading, hasResolved, error, errorMessage, onRetry, onRetryStudents, studentLoading, studentError, studentErrorMessage, profileType, studentTotal, schoolYearAvailable, s, darkMode }: { student: ApiStudent | null; items: AttendanceItem[]; month: string; yearStartsOn: string; yearEndsOn: string; onMonthChange: (month: string) => void; loading: boolean; hasResolved: boolean; error: boolean; errorMessage?: string; onRetry: () => void; onRetryStudents: () => void; studentLoading: boolean; studentError: boolean; studentErrorMessage?: string; profileType: MobileAccountProfile; studentTotal: number; schoolYearAvailable: boolean; s: ReturnType<typeof createSchoolStyles>; darkMode: boolean }) {
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const months = useMemo(() => availableMonths(yearStartsOn, yearEndsOn), [yearStartsOn, yearEndsOn]);
  const [filter, setFilter] = useState<'all' | 'present' | 'absence' | 'late'>('all');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const monthIndex = months.indexOf(month);
  const monthEvents = useMemo(() => summarizeAttendance(items), [items]);
  const selectedEvents = useMemo(() => {
    const source = selectedDay ? items.filter(item => item.date.slice(0, 10) === selectedDay) : items;
    return sortAttendanceItems(filterAttendance(source, filter));
  }, [items, selectedDay, filter]);
  const monthChange = (nextMonth: string) => { setSelectedDay(null); onMonthChange(nextMonth); };
  if (!student) return <StudentSelectionState loading={studentLoading} error={studentError} errorMessage={studentErrorMessage} onRetry={studentError ? onRetryStudents : onRetry} profileType={profileType} total={studentTotal} schoolYearAvailable={schoolYearAvailable} s={s} darkMode={darkMode} />;
  const metrics = [
    { key: 'Présences', value: monthEvents.present, icon: 'check' as const, color: palette.attendancePresent, bg: palette.iconTealBg },
    { key: 'Absences', value: monthEvents.absent, icon: 'close' as const, color: palette.attendanceAbsent, bg: palette.dangerBg },
    { key: 'Justifiées', value: monthEvents.justified, icon: 'shield' as const, color: palette.info, bg: palette.iconBlueBg },
    { key: 'Non justifiées', value: monthEvents.unexcused, icon: 'attendance' as const, color: palette.danger, bg: palette.dangerBg },
    { key: 'Retards', value: monthEvents.late, icon: 'calendar' as const, color: palette.attendanceLate, bg: palette.iconAmberBg },
  ];
  return <View style={s.surfaceCard}>
    <View style={s.surfaceHeader}><View style={[s.smallIcon, { backgroundColor: palette.iconTealBg }]}><CampusIcon name="attendance" size={20} color={palette.success} /></View><View style={s.headingCopy}><Text style={s.sectionTitle}>{t(language, 'Présences et retards')}</Text><Text style={s.meta}>{student.first_name} {student.last_name}</Text></View></View>
    <View style={s.monthControl}>
      <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'Mois précédent')} accessibilityState={{ disabled: monthIndex < 0 || monthIndex >= months.length - 1 }} disabled={monthIndex < 0 || monthIndex >= months.length - 1} onPress={() => monthChange(months[monthIndex + 1])} style={[s.monthArrow, (monthIndex < 0 || monthIndex >= months.length - 1) && s.monthArrowDisabled]}><CampusIcon name="back" size={17} color={palette.accent} /></Pressable>
      <Text style={s.monthHeading}>{formatMonth(month, language)}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'Mois suivant')} accessibilityState={{ disabled: monthIndex < 0 || monthIndex <= 0 }} disabled={monthIndex < 0 || monthIndex <= 0} onPress={() => monthChange(months[monthIndex - 1])} style={[s.monthArrow, monthIndex <= 0 && s.monthArrowDisabled]}><CampusIcon name="next" size={17} color={palette.accent} /></Pressable>
    </View>
    {months.length <= 1 && <Text style={s.meta}>{t(language, 'Période de l’année scolaire')}</Text>}
    <AttendanceCalendar month={month} items={items} language={language} darkMode={darkMode} selectedDay={selectedDay} onSelectDay={setSelectedDay} />
    <View style={s.statsGrid}>{metrics.map(metric => <View key={metric.key} style={s.statCard}><View style={s.statLabelRow}><View style={[s.statIcon, { backgroundColor: metric.bg }]}><CampusIcon name={metric.icon} size={13} color={metric.color} /></View><Text style={s.statLabel} numberOfLines={2}>{t(language, metric.key)}</Text></View><Text style={s.statValue}>{monthEvents.unknown === items.length && items.length ? '—' : metric.value}</Text></View>)}</View>
    <View style={s.attendanceFilters}>{([['all', 'Tous'], ['present', 'Présences'], ['absence', 'Absences'], ['late', 'Retards']] as const).map(([key, label]) => <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: filter === key }} onPress={() => setFilter(key)} style={[s.attendanceFilter, filter === key && s.attendanceFilterActive]}><Text style={[s.attendanceFilterText, filter === key && s.attendanceFilterTextActive]}>{t(language, label)}</Text></Pressable>)}</View>
    {selectedDay ? <Text style={s.selectedDayLabel}>{t(language, 'Jour sélectionné')} · {formatDate(selectedDay, language)}</Text> : null}
    {selectedEvents.length ? <SkeletonFadeIn>{selectedEvents.map((item, index) => { const kind = attendanceKind(item.status); const tone = kind === 'absence' ? palette.attendanceAbsent : kind === 'late' ? palette.attendanceLate : kind === 'present' ? palette.attendancePresent : palette.accent; const statusText = translateAttendance(item.status, language) + (kind === 'absence' && typeof item.justified === 'boolean' ? ' · ' + t(language, item.justified ? 'Justifiée' : 'Non justifiée') : ''); return <View key={`${item.date}-${item.slot}-${index}`} style={s.eventCard}><View style={[s.eventIcon, { backgroundColor: kind === 'absence' ? palette.dangerBg : kind === 'late' ? palette.iconAmberBg : kind === 'present' ? palette.iconTealBg : palette.iconBlueBg }]}><CampusIcon name={kind === 'absence' ? 'close' : kind === 'late' ? 'calendar' : kind === 'present' ? 'check' : 'attendance'} size={18} color={tone} /></View><View style={s.eventCopy}><Text style={s.eventTitle}>{statusText}{item.slot ? ` · ${item.slot}` : ''}</Text><Text style={s.eventMeta}>{formatDate(item.date, language)}{item.reason ? ` · ${item.reason}` : ''}</Text></View></View>; })}</SkeletonFadeIn> : null}
    {!items.length && !hasResolved && loading && !error ? <SkeletonRows count={4} variant="attendance" /> : null}
    {hasResolved && !items.length ? <EmptyState icon="attendance" title="Aucune donnée de présence pour ce mois." description="Aucun événement pour cette période." darkMode={darkMode} /> : null}{items.length > 0 && !selectedEvents.length ? <EmptyState icon="attendance" title="Aucun résultat pour ce filtre" description="Modifiez le filtre ou la journée sélectionnée." darkMode={darkMode} /> : null}
    {error ? <RetryCard message={errorMessage || t(language, 'Impossible de charger les présences.')} onRetry={onRetry} darkMode={darkMode} /> : null}
  </View>;
}

function AttendanceCalendar({ month, items, language, darkMode, selectedDay, onSelectDay }: { month: string; items: AttendanceItem[]; language: Language; darkMode: boolean; selectedDay: string | null; onSelectDay: (date: string) => void }) {
  const palette = getSchoolPalette(darkMode);
  const [year, monthNumber] = month.split('-').map(Number);
  if (!year || !monthNumber) return null;
  const weekStartsOn = language === 'en' ? 0 : 1;
  const offset = (new Date(year, monthNumber - 1, 1).getDay() - weekStartsOn + 7) % 7;
  const dayCount = new Date(year, monthNumber, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: dayCount }, (_, index) => index + 1)];
  const statusByDay = new Map<number, string[]>();
  items.forEach(item => {
    const date = parseLocalDate(item.date);
    if (!date || date.getFullYear() !== year || date.getMonth() + 1 !== monthNumber) return;
    const day = date.getDate();
    statusByDay.set(day, [...(statusByDay.get(day) ?? []), item.status]);
  });
  const weekDays = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-US' : 'fr-FR', { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + ((weekStartsOn + index) % 7)))));
  return <View accessibilityLabel={t(language, 'Calendrier des présences')} style={{ marginTop: 4, marginBottom: 8 }}>
    <View style={{ flexDirection: 'row', marginBottom: 4 }}>{weekDays.map((label, index) => <Text key={`${label}-${index}`} style={{ width: '14.285%', color: palette.calendarText, fontSize: 11, fontWeight: '600', textAlign: 'center' }}>{label}</Text>)}</View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{cells.map((day, index) => {
      if (day === null) return <View key={`empty-${index}`} style={{ width: '14.285%', height: 48 }} />;
      const dateKey = `${year}-${String(monthNumber).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const statuses = statusByDay.get(day) ?? [];
      const kinds = statuses.map(attendanceKind);
      const tone = kinds.includes('absence') ? palette.attendanceAbsent : kinds.includes('late') ? palette.attendanceLate : kinds.includes('present') ? palette.attendancePresent : null;
      const selected = selectedDay === dateKey;
      const dateLabel = new Intl.DateTimeFormat(language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${dateKey}T12:00:00Z`));
      return <View key={day} style={{ width: '14.285%', height: 48, alignItems: 'center', justifyContent: 'center' }}><Pressable accessibilityRole="button" accessibilityLabel={`${dateLabel}${statuses.length ? ` · ${statuses.join(', ')} · ${statuses.length} ${t(language, 'événements')}` : ` · ${t(language, 'Aucun événement enregistré')}`}`} accessibilityState={{ selected }} onPress={() => onSelectDay(dateKey)} hitSlop={3} style={{ width: '100%', height: 48, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: selected ? palette.accent : tone ? palette.calendarCell : 'transparent', borderWidth: selected ? 1 : tone ? 1 : 0, borderColor: selected ? palette.accent : tone ?? 'transparent', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: selected ? palette.onAccent : tone ?? palette.calendarText, fontSize: 13, fontWeight: selected || tone ? '700' : '400' }}>{day}</Text>{statuses.length > 1 ? <View style={{ position: 'absolute', right: -2, top: -2, minWidth: 13, height: 13, borderRadius: 7, backgroundColor: palette.accent, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: palette.onAccent, fontSize: 10, fontWeight: '800' }}>{statuses.length}</Text></View> : null}</View></Pressable></View>;
    })}</View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 5, marginTop: 7 }}>{([[palette.attendancePresent, 'Présent'], [palette.attendanceAbsent, 'Absent'], [palette.attendanceLate, 'En retard']] as const).map(([color, label]) => <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }} /><Text style={{ color: palette.calendarText, fontSize: 11 }}>{t(language, label)}</Text></View>)}</View>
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
    {!items.length && loading && !error ? <SkeletonRows count={4} variant="grade" /> : null}{!items.length && !loading && !error ? <EmptyState icon="grades" title="Aucune note publiée pour cet élève." description="Les résultats apparaîtront ici après leur publication par l’établissement." /> : null}{error ? <RetryCard message={t(language, 'Impossible de charger les résultats.')} onRetry={onRetry} darkMode={darkMode} /> : null}
  </View>;
}

function StudentSelectionState({ loading, error, errorMessage, onRetry, profileType, total, schoolYearAvailable, s, darkMode }: { loading: boolean; error: boolean; errorMessage?: string; onRetry: () => void; profileType: MobileAccountProfile; total: number; schoolYearAvailable: boolean; s: ReturnType<typeof createSchoolStyles>; darkMode: boolean }) {
  if (loading) return <View style={s.surfaceCard}><SkeletonRows count={3} variant="student" /></View>;
  const kind = error ? 'error' : !schoolYearAvailable ? 'no-academic-year' : profileType === 'student' ? total > 1 ? 'student-ambiguous' : 'student-empty' : total > 1 ? 'parent-select' : 'parent-empty';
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
function formatMonth(key: string, language: Language) { const [year, month] = key.split('-').map(Number); return new Intl.DateTimeFormat(language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-US' : 'fr-FR', { month: 'short', year: '2-digit' }).format(new Date(year, month - 1, 1)); }
function formatDate(value: string, language: Language) { const date = parseLocalDate(value.slice(0, 10)); return date ? new Intl.DateTimeFormat(language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date) : value; }
function translateAttendance(value: string, language: Language) { switch (value) { case 'absent': return t(language, 'Absent'); case 'present': return t(language, 'Présent'); case 'late': return t(language, 'En retard'); default: return value; } }



