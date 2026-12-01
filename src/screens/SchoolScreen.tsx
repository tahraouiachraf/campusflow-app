import React from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { ApiStudent } from '../api';
import type { AttendanceItem, Dashboard, FinanceReport, GradeItem, LoginResult, MessageItem, SchoolPage, StudentFinance, TimetableItem, TransportItem } from '../types';
import { C, styles } from '../theme';
import { barPercent, initials, weekdayName } from '../utils';
import { money } from '../api';
import { ActivityRow, LoadingOrEmpty, Metric, Panel } from '../components/Shared';

export function SchoolScreen({ page, setPage, openStudents, timetable, messages, unreadMessagesCount, messageCanLoadMore, messagesMoreLoading, loadMoreMessages, attendance, grades, transport, selectedStudent, canViewTransport, month }: { page: SchoolPage; setPage: (value: SchoolPage) => void; openStudents: () => void; timetable: TimetableItem[]; messages: MessageItem[]; unreadMessagesCount: number; messageCanLoadMore: boolean; messagesMoreLoading: boolean; loadMoreMessages: () => void; attendance: AttendanceItem[]; grades: GradeItem[]; transport: TransportItem[]; selectedStudent: ApiStudent | null; canViewTransport: boolean; month: string }) {
  if (page === 'home') return <><Text style={styles.muted}>Accédez directement à chaque rubrique scolaire.</Text><View style={[styles.panel, { paddingVertical: 4 }]}>
    <PageShortcut icon="▦" title="Emploi du temps" subtitle="Cours, horaires et classes" onPress={() => setPage('timetable')} />
    <PageShortcut icon="✓" title="Présences" subtitle={selectedStudent ? `${selectedStudent.first_name} ${selectedStudent.last_name} · ${month}` : 'Choisir un élève pour consulter son suivi'} onPress={() => selectedStudent ? setPage('attendance') : openStudents()} />
    <PageShortcut icon="★" title="Notes publiées" subtitle={selectedStudent ? `${selectedStudent.first_name} ${selectedStudent.last_name}` : 'Choisir un élève pour consulter ses notes'} onPress={() => selectedStudent ? setPage('learning') : openStudents()} />
    {canViewTransport ? <PageShortcut icon="↗" title="Transport par élève" subtitle={`${transport.length} élèves actifs · ${month}`} onPress={() => setPage('transport')} /> : null}
    <PageShortcut icon="✉" title="Messages reçus" subtitle={unreadMessagesCount ? `${unreadMessagesCount} non lu${unreadMessagesCount > 1 ? 's' : ''} · consulter la boîte` : 'Boîte de réception à jour'} onPress={() => setPage('messages')} />
  </View></>;

  if (page === 'timetable') return <Panel title="Cours et horaires">{timetable.map(item => <View key={item.id} style={styles.listRow}><Text style={styles.listTitle}>{weekdayName(item.weekday)} · {item.starts_at.slice(0, 5)}–{item.ends_at.slice(0, 5)}</Text><Text style={styles.listMeta}>{item.subject ?? 'Cours'} · {item.classroom.name}{item.room ? ` · ${item.room}` : ''}{item.teacher ? ` · ${item.teacher}` : ''}</Text></View>)}{!timetable.length ? <Text style={styles.empty}>Aucun créneau disponible pour ce compte.</Text> : null}</Panel>;

  if (page === 'attendance') return selectedStudent ? <Panel title={`Présences · ${selectedStudent.first_name} ${selectedStudent.last_name}`}><Text style={styles.listMeta}>Période : {month}</Text>{attendance.map((item, index) => <View key={`${item.date}-${item.slot}-${index}`} style={styles.listRow}><Text style={styles.listTitle}>{item.date} · {item.slot}</Text><Text style={styles.listMeta}>{item.status}{item.justified ? ' · Justifiée' : ''}{item.reason ? ` · ${item.reason}` : ''}</Text></View>)}{!attendance.length ? <Text style={styles.empty}>Aucune présence pour cette période.</Text> : null}</Panel> : <EmptyStudentPage message="Sélectionnez un élève pour afficher ses présences." openStudents={openStudents} />;

  if (page === 'learning') return selectedStudent ? <Panel title={`Notes publiées · ${selectedStudent.first_name} ${selectedStudent.last_name}`}>{grades.map(grade => <View key={grade.id} style={styles.listRow}><Text style={styles.listTitle}>{grade.item.title} · {grade.score ?? '—'}/{grade.item.scale}</Text><Text style={styles.listMeta}>{grade.item.subject ?? 'Matière'}{grade.item.due_on ? ` · ${grade.item.due_on}` : ''}{grade.comment ? ` · ${grade.comment}` : ''}</Text></View>)}{!grades.length ? <Text style={styles.empty}>Aucune note publiée pour cet élève.</Text> : null}</Panel> : <EmptyStudentPage message="Sélectionnez un élève pour afficher ses notes publiées." openStudents={openStudents} />;

  if (page === 'transport') return canViewTransport ? <Panel title={`Transport actif · ${month}`}>{transport.map(item => <View key={item.enrollment_id} style={styles.listRow}><Text style={styles.listTitle}>{item.student.name}</Text><Text style={styles.listMeta}>{item.classroom ?? 'Classe non définie'} · {item.route ?? 'Circuit non affecté'}{item.stop ? ` · ${item.stop}` : ''} · {item.monthly_tariff_cents === null ? 'Tarif non défini' : money(item.monthly_tariff_cents)}</Text></View>)}{!transport.length ? <Text style={styles.empty}>Aucun élève avec transport actif pour ce mois.</Text> : null}</Panel> : <Panel title="Transport"><Text style={styles.muted}>Votre compte ne dispose pas de l’autorisation de consulter le transport.</Text></Panel>;

  return <Panel title={`Messages reçus · ${unreadMessagesCount} non lu${unreadMessagesCount > 1 ? 's' : ''}`}>{messages.map(message => <View key={message.id} style={styles.listRow}><Text style={styles.listTitle}>{message.subject}</Text><Text style={styles.listMeta}>{message.body}</Text><Text style={styles.listMeta}>{new Date(message.sent_at).toLocaleDateString('fr-FR')} · {message.read_at ? 'Lu' : 'Non lu'}</Text></View>)}{!messages.length ? <Text style={styles.empty}>Aucun message reçu.</Text> : null}{messageCanLoadMore ? <TouchableOpacity accessibilityRole="button" disabled={messagesMoreLoading} onPress={loadMoreMessages} style={styles.secondaryButton}><Text style={styles.secondaryText}>{messagesMoreLoading ? 'Chargement…' : 'Charger la suite'}</Text></TouchableOpacity> : null}</Panel>;
}

export function EmptyStudentPage({ message, openStudents }: { message: string; openStudents: () => void }) {
  return <Panel title="Choisir un élève"><Text style={styles.muted}>{message}</Text><TouchableOpacity accessibilityRole="button" onPress={openStudents} style={styles.primaryButton}><Text style={styles.primaryText}>Ouvrir la liste des élèves</Text></TouchableOpacity></Panel>;
}

export function PageShortcut({ icon, title, subtitle, onPress }: { icon: string; title: string; subtitle: string; onPress: () => void }) {
  return <TouchableOpacity accessibilityRole="button" onPress={onPress} style={styles.studentRow}><View style={styles.studentAvatar}><Text style={styles.studentInitial}>{icon}</Text></View><View style={{ flex: 1 }}><Text style={styles.listTitle}>{title}</Text><Text style={styles.listMeta}>{subtitle}</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>;
}
