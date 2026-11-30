import React from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { ApiStudent } from '../api';
import type { AttendanceItem, Dashboard, FinanceReport, GradeItem, LoginResult, MessageItem, SchoolPage, StudentFinance, TimetableItem, TransportItem } from '../types';
import { C, styles } from '../theme';
import { barPercent, initials, weekdayName } from '../utils';
import { money } from '../api';
import { ActivityRow, LoadingOrEmpty, Metric, Panel } from '../components/Shared';

export function HomeScreen({ userName, dashboard }: { userName: string; dashboard: Dashboard | null }) {
  return <><View style={styles.welcome}><View style={{ flex: 1 }}><Text style={styles.welcomeCaption}>TABLEAU DE BORD</Text><Text style={styles.welcomeTitle}>Bonjour, {userName.split(' ')[0] || 'bienvenue'}</Text><Text style={styles.welcomeSub}>Données chargées depuis votre établissement.</Text></View><View style={styles.avatar}><Text style={styles.avatarText}>{initials(userName)}</Text></View></View><View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Vue d’ensemble</Text><Text style={styles.sectionHint}>{dashboard?.academic_year.name ?? 'Chargement…'}</Text></View><View style={styles.metricGrid}><Metric label="Élèves actifs" value={dashboard ? String(dashboard.students?.active ?? '—') : '…'} icon="É" tone="green" /><Metric label="Encaissements du mois" value={dashboard?.finance ? money(dashboard.finance.received_cents) : '—'} icon="↗" tone="blue" /><Metric label="Décaissements du mois" value={dashboard?.finance ? money(dashboard.finance.spent_cents) : '—'} icon="↘" tone="amber" /><Metric label="Solde net du mois" value={dashboard?.finance ? money(dashboard.finance.net_cents) : '—'} icon="=" tone="violet" /></View>{!dashboard ? <ActivityIndicator color={C.green} /> : null}</>;
}
