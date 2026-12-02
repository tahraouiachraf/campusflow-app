import React from 'react';
import { ActivityIndicator, ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import { Text } from '../i18n';
import type { ApiStudent } from '../api';
import type { AttendanceItem, Dashboard, FinanceReport, GradeItem, LoginResult, MessageItem, SchoolPage, StudentFinance, TimetableItem, TransportItem } from '../types';
import { C, styles } from '../theme';
import { barPercent, initials, weekdayName } from '../utils';
import { money } from '../api';
import { ActivityRow, LoadingOrEmpty, Metric, Panel } from '../components/Shared';

export function ReportsScreen({ report, loading, range, setRange }: { report: FinanceReport | null; loading: boolean; range: 'week' | 'month' | 'year'; setRange: (value: 'week' | 'month' | 'year') => void }) {
  return <><Text style={styles.muted}>Choisissez une période pour charger les rapports financiers.</Text><View style={styles.periodRow}>{(['week', 'month', 'year'] as const).map(value => <TouchableOpacity key={value} onPress={() => setRange(value)} style={[styles.pill, range === value && styles.pillActive]}><Text style={[styles.pillText, range === value && styles.pillTextActive]}>{value === 'week' ? 'Cette semaine' : value === 'month' ? 'Ce mois' : 'Cette année'}</Text></TouchableOpacity>)}</View>{report ? <><View style={styles.metricGrid}><Metric label="Encaissements" value={money(report.received_cents)} icon="↗" tone="green" /><Metric label="Décaissements" value={money(report.spent_cents)} icon="↘" tone="amber" /><Metric label="Différence nette" value={money(report.net_cents)} icon="=" tone="blue" /></View><Panel title="Mouvements par mode de paiement">{report.methods.map(method => <View key={method.key} style={styles.chartRow}><View style={{ flex: 1 }}><Text style={styles.listTitle}>{method.label}</Text><Text style={styles.listMeta}>Entrées {money(method.income_cents)}</Text></View><View style={styles.chartTrack}><View style={[styles.chartBar, { width: `${barPercent(method.income_cents, report.methods)}%` }]} /></View></View>)}{!report.methods.length ? <Text style={styles.empty}>Aucun mouvement sur cette période.</Text> : null}</Panel><Panel title="Encaissements annulés">{report.cancelled_receipts.map(item => <ActivityRow key={item.number} title={`${item.student} · ${item.number}`} detail={`${item.paid_on} · Motif : ${item.reason || 'Non précisé'}`} amount={money(item.amount_cents)} />)}{!report.cancelled_receipts.length ? <Text style={styles.empty}>Aucun encaissement annulé sur cette période.</Text> : null}</Panel></> : <LoadingOrEmpty loading={loading} />}</>;
}
