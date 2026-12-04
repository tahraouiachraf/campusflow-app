import React, { useMemo, useState } from 'react';
import { ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import { Text, useLanguage, t } from '../i18n';
import { CampusIcon } from '../components/CampusIcon';
import type { CampusIconName } from '../components/CampusIcon';
import type { ApiStudent } from '../api';
import type { AttendanceItem, Dashboard, FinanceReport, GradeItem, LoginResult, MessageItem, SchoolPage, StudentFinance, TimetableItem, TransportItem } from '../types';
import { C, resolveIconBackground, styles } from '../theme';
import { barPercent, initials, weekdayName } from '../utils';
import { money } from '../api';
import { ActivityRow, LoadingOrEmpty, Metric, Panel } from '../components/Shared';
import { EmptyState } from '../components/EmptyState';
import { SkeletonRows } from '../components/Shared';

export function SchoolScreen({ page, loading, hasError = false, setPage, openStudents, timetable, messages, unreadMessagesCount, messageCanLoadMore, messagesMoreLoading, loadMoreMessages, attendance, grades, transport, selectedStudent, canViewTransport, month }: { page: SchoolPage; loading: boolean; hasError?: boolean; setPage: (value: SchoolPage) => void; openStudents: () => void; timetable: TimetableItem[]; messages: MessageItem[]; unreadMessagesCount: number; messageCanLoadMore: boolean; messagesMoreLoading: boolean; loadMoreMessages: () => void; attendance: AttendanceItem[]; grades: GradeItem[]; transport: TransportItem[]; selectedStudent: ApiStudent | null; canViewTransport: boolean; month: string }) {
  const language = useLanguage();
  const [scheduleMode, setScheduleMode] = useState<'week' | 'day'>('week');
  const [selectedWeekday, setSelectedWeekday] = useState<number | null>(null);
  const scheduleDays = useMemo(() => [...new Set(timetable.map(item => item.weekday))].sort((a, b) => a - b), [timetable]);
  const visibleTimetable = useMemo(() => timetable
    .filter(item => scheduleMode === 'week' || selectedWeekday === null || item.weekday === selectedWeekday)
    .slice()
    .sort((a, b) => a.weekday - b.weekday || a.starts_at.localeCompare(b.starts_at)), [timetable, scheduleMode, selectedWeekday]);
  if (page === 'home') return <><Text style={styles.schoolHubIntro}>{t(language,'Accédez directement à chaque rubrique scolaire.')}</Text><View style={styles.schoolServiceGrid}>
    <PageShortcut icon="calendar" title="Emploi du temps" subtitle="Cours, horaires et classes" onPress={() => setPage('timetable')} />
    <PageShortcut icon="attendance" title="Présences" subtitle={selectedStudent ? `${selectedStudent.first_name} ${selectedStudent.last_name} · ${month}` : 'Choisir un élève pour consulter son suivi'} onPress={() => selectedStudent ? setPage('attendance') : openStudents()} />
    <PageShortcut icon="grades" title="Notes publiées" subtitle={selectedStudent ? `${selectedStudent.first_name} ${selectedStudent.last_name}` : 'Choisir un élève pour consulter ses notes'} onPress={() => selectedStudent ? setPage('learning') : openStudents()} />
    {canViewTransport ? <PageShortcut icon="transport" title="Transport par élève" subtitle={`${transport.length} ${t(language,'élèves actifs')} · ${month}`} onPress={() => setPage('transport')} /> : null}
    <PageShortcut icon="message" title="Messages reçus" subtitle={unreadMessagesCount ? `${unreadMessagesCount} non lu${unreadMessagesCount > 1 ? 's' : ''} · consulter la boîte` : 'Boîte de réception à jour'} onPress={() => setPage('messages')} />
  </View></>;

  if (page === 'timetable') return <Panel title="Cours et horaires">
    {timetable.length ? <>
      <View style={styles.scheduleModeRow}>
        {(['week', 'day'] as const).map(mode => <TouchableOpacity key={mode} accessibilityRole="button" accessibilityState={{ selected: scheduleMode === mode }} onPress={() => { setScheduleMode(mode); if (mode === 'day' && selectedWeekday === null) setSelectedWeekday(scheduleDays[0] ?? null); }} style={[styles.scheduleModeButton, scheduleMode === mode && styles.scheduleModeButtonActive]}>
          <Text style={[styles.scheduleModeText, scheduleMode === mode && styles.scheduleModeTextActive]}>{t(language, mode === 'week' ? 'Semaine' : 'Jour')}</Text>
        </TouchableOpacity>)}
      </View>
      {scheduleMode === 'day' && scheduleDays.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scheduleDayList}>
        {scheduleDays.map(day => <TouchableOpacity key={day} accessibilityRole="button" accessibilityState={{ selected: selectedWeekday === day }} onPress={() => setSelectedWeekday(day)} style={[styles.scheduleDayChip, selectedWeekday === day && styles.scheduleDayChipActive]}>
          <Text style={[styles.scheduleDayText, selectedWeekday === day && styles.scheduleDayTextActive]}>{t(language, weekdayName(day))}</Text>
        </TouchableOpacity>)}
      </ScrollView> : null}
    </> : null}
    {visibleTimetable.map(item => <View key={item.id} style={styles.timetableRow}>
      <View style={styles.timetableTime}><Text style={styles.timetableDay}>{t(language,weekdayName(item.weekday))}</Text><Text style={styles.timetableHours}>{item.starts_at.slice(0, 5)}–{item.ends_at.slice(0, 5)}</Text></View>
      <View style={styles.timetableDetails}><Text style={styles.listTitle}>{item.subject ?? 'Cours'}</Text><Text style={styles.listMeta}>{item.classroom.name}{item.room ? ` · ${item.room}` : ''}{item.teacher ? ` · ${item.teacher}` : ''}</Text></View>
      <View style={styles.timetableMarker}><CampusIcon name="calendar" size={18} color={C.blue}/></View>
    </View>)}
    {!timetable.length && loading ? <SkeletonRows count={4} variant="course" /> : null}
    {!timetable.length && !loading && !hasError ? <EmptyState icon="calendar" title="Aucun cours à afficher" description="Les cours publiés par votre établissement apparaîtront ici." /> : null}
    {timetable.length > 0 && !visibleTimetable.length ? <EmptyState icon="calendar" title="Aucun cours ce jour-là." /> : null}
  </Panel>;

  if (page === 'attendance') return selectedStudent ? <Panel title={`${t(language,'Présences')} · ${selectedStudent.first_name} ${selectedStudent.last_name}`}><Text style={styles.listMeta}>{t(language,'Période : ')}{month}</Text>{attendance.map((item, index) => <View key={`${item.date}-${item.slot}-${index}`} style={styles.listRow}><Text style={styles.listTitle}>{item.date} · {item.slot}</Text><Text style={styles.listMeta}>{item.status}{item.justified ? ` · ${t(language,'Justifiée')}` : ''}{item.reason ? ` · ${item.reason}` : ''}</Text></View>)}{!attendance.length && loading ? <SkeletonRows count={4} variant="attendance" /> : null}{!attendance.length && !loading && !hasError ? <EmptyState icon="calendar" title="Aucune présence pour cette période." /> : null}</Panel> : <EmptyStudentPage message="Sélectionnez un élève pour afficher ses présences." openStudents={openStudents} />;

  if (page === 'learning') return selectedStudent ? <Panel title={`${t(language,'Notes publiées')} · ${selectedStudent.first_name} ${selectedStudent.last_name}`}>{grades.map(grade => <View key={grade.id} style={styles.listRow}><Text style={styles.listTitle}>{grade.item.title} · {grade.score ?? '—'}/{grade.item.scale}</Text><Text style={styles.listMeta}>{grade.item.subject ?? t(language,'Matière')}{grade.item.due_on ? ` · ${grade.item.due_on}` : ''}{grade.comment ? ` · ${grade.comment}` : ''}</Text></View>)}{!grades.length && loading ? <SkeletonRows count={4} variant="grade" /> : null}{!grades.length && !loading && !hasError ? <EmptyState icon="grades" title="Aucune note publiée pour cet élève." /> : null}</Panel> : <EmptyStudentPage message="Sélectionnez un élève pour afficher ses notes publiées." openStudents={openStudents} />;

  if (page === 'transport') return canViewTransport ? <Panel title={`${t(language,'Transport actif')} · ${month}`}>{transport.map(item => <View key={item.enrollment_id} style={styles.listRow}><Text style={styles.listTitle}>{item.student.name}</Text><Text style={styles.listMeta}>{item.classroom ?? t(language,'Classe non définie')} · {item.route ?? t(language,'Circuit non affecté')}{item.stop ? ` · ${item.stop}` : ''} · ${item.monthly_tariff_cents === null ? t(language,'Tarif non défini') : money(item.monthly_tariff_cents)}</Text></View>)}{!transport.length && loading ? <SkeletonRows count={4} variant="student" /> : null}{!transport.length && !loading && !hasError ? <EmptyState icon="transport" title="Aucun élève avec transport actif pour ce mois." /> : null}</Panel> : <Panel title={t(language,'Transport')}><Text style={styles.muted}>{t(language,'Votre compte ne dispose pas de l’autorisation de consulter le transport.')}</Text></Panel>;

  return <Panel title={`${t(language,'Messages reçus')} · ${unreadMessagesCount} ${t(language,unreadMessagesCount > 1 ? 'non lus' : 'non lu')}`}>{messages.map(message => <View key={message.id} style={styles.listRow}><Text style={styles.listTitle}>{message.subject}</Text><Text style={styles.listMeta}>{message.body}</Text><Text style={styles.listMeta}>{new Date(message.sent_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')} · {t(language,message.read_at ? 'Lu' : 'Non lu')}</Text></View>)}{!messages.length && loading ? <SkeletonRows count={3} variant="message" /> : null}{!messages.length && !loading && !hasError ? <EmptyState icon="message" title="Aucun message reçu." /> : null}{messagesMoreLoading ? <SkeletonRows count={2} variant="message" /> : null}{messageCanLoadMore && !messagesMoreLoading ? <TouchableOpacity accessibilityRole="button" onPress={loadMoreMessages} style={styles.secondaryButton}><Text style={styles.secondaryText}>{t(language,'Charger la suite')}</Text></TouchableOpacity> : null}</Panel>;
}

export function EmptyStudentPage({ message, openStudents }: { message: string; openStudents: () => void }) {
  const language = useLanguage();
  return <Panel title={t(language,'Choisir un élève')}><Text style={styles.muted}>{t(language,message)}</Text><TouchableOpacity accessibilityRole="button" onPress={openStudents} style={styles.primaryButton}><Text style={styles.primaryText}>{t(language,'Ouvrir la liste des élèves')}</Text></TouchableOpacity></Panel>;
}

export function PageShortcut({ icon, title, subtitle, onPress }: { icon: CampusIconName; title: string; subtitle: string; onPress: () => void }) {
  const tone = icon === 'message' ? '#FCECF2' : icon === 'attendance' ? '#E5F5F4' : icon === 'grades' ? '#FFF5D9' : '#E7F1FF';
  const iconColor = icon === 'message' ? '#C65F86' : icon === 'attendance' ? '#348B84' : icon === 'grades' ? '#C0952C' : C.blue;
  return <TouchableOpacity accessibilityRole="button" onPress={onPress} style={styles.schoolServiceCard}><View style={[styles.schoolServiceIcon, { backgroundColor: resolveIconBackground(tone) }]}><CampusIcon name={icon} size={22} color={iconColor}/></View><Text style={styles.schoolServiceTitle} numberOfLines={2}>{title}</Text><Text style={styles.schoolServiceSubtitle} numberOfLines={2}>{subtitle}</Text></TouchableOpacity>;
}
