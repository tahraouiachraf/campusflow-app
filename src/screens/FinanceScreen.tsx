import React from 'react';
import { ActivityIndicator, ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import { Text } from '../i18n';
import type { ApiStudent } from '../api';
import type { AttendanceItem, Dashboard, FinanceReport, GradeItem, LoginResult, MessageItem, SchoolPage, StudentFinance, TimetableItem, TransportItem } from '../types';
import { C, styles } from '../theme';
import { barPercent, initials, weekdayName } from '../utils';
import { money } from '../api';
import { ActivityRow, LoadingOrEmpty, Metric, Panel } from '../components/Shared';

export function FinanceScreen({ report, loading }: { report: FinanceReport | null; loading: boolean }) {
  return <><Text style={styles.muted}>Encaissements et décaissements du mois sélectionné dans Rapports.</Text>{report ? <><View style={styles.financeTotal}><Text style={styles.financeTotalLabel}>ENCAISSEMENTS DE LA PÉRIODE</Text><Text style={styles.financeTotalValue}>{money(report.received_cents)}</Text><Text style={styles.financeTotalFoot}>Différence nette : {money(report.net_cents)}</Text></View><Panel title="Mouvements par mode de paiement">{report.methods.map(method => <View key={method.key} style={styles.methodRow}><Text style={styles.listTitle}>{method.label}</Text><Text style={styles.listMeta}>Entrées {money(method.income_cents)} · Sorties {money(method.expense_cents)}</Text><Text style={styles.methodNet}>Différence {money(method.net_cents)}</Text></View>)}{!report.methods.length ? <Text style={styles.empty}>Aucun mouvement sur la période.</Text> : null}</Panel><Panel title="Derniers encaissements">{report.receipts.items.slice(0, 10).map(item => <ActivityRow key={item.number} title={item.student} detail={`${item.number} · ${item.method} · ${item.paid_on}`} amount={money(item.amount_cents)} />)}{!report.receipts.items.length ? <Text style={styles.empty}>Aucun encaissement sur la période.</Text> : null}</Panel></> : <LoadingOrEmpty loading={loading} />}</>;
}
