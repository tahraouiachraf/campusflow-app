import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import type { Dashboard, Tab } from '../types';
import { C, styles } from '../theme';
import { initials } from '../utils';
import { money } from '../api';
import { Metric } from '../components/Shared';

export function HomeScreen({ userName, dashboard, openTab }: { userName: string; dashboard: Dashboard | null; openTab: (tab: Tab) => void }) {
  const quickLinks: { title: string; subtitle: string; icon: string; tone: string; tab: Tab }[] = [
    { title: 'Élèves', subtitle: 'Rechercher un dossier', icon: '♙', tone: 'green', tab: 'students' },
    { title: 'Vie scolaire', subtitle: 'Cours et messages', icon: '▦', tone: 'blue', tab: 'school' },
    { title: 'Finances', subtitle: 'Encaissements', icon: '↗', tone: 'amber', tab: 'finance' },
    { title: 'Rapports', subtitle: 'Suivi des périodes', icon: '▤', tone: 'violet', tab: 'reports' },
  ];
  return <>
    <View style={styles.welcome}><View style={{ flex: 1 }}><Text style={styles.welcomeCaption}>ESPACE MANAHIJ</Text><Text style={styles.welcomeTitle}>Bonjour, {userName.split(' ')[0] || 'bienvenue'}</Text><Text style={styles.welcomeSub}>Retrouvez vos rubriques et les informations de votre établissement.</Text></View><View style={styles.avatar}><Text style={styles.avatarText}>{initials(userName)}</Text></View></View>
    <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Accès rapides</Text><Text style={styles.sectionHint}>{dashboard?.academic_year.name ?? 'Année scolaire'}</Text></View>
    <View style={styles.shortcutGrid}>{quickLinks.map(item => <TouchableOpacity key={item.tab} accessibilityRole="button" onPress={() => openTab(item.tab)} style={styles.shortcutCard}><View style={[styles.shortcutIcon, { backgroundColor: ({ green: '#E6F3ED', blue: '#EAF0FC', amber: '#FFF2DE', violet: '#F1EDFA' } as Record<string, string>)[item.tone] }]}><Text style={[styles.shortcutGlyph, { color: ({ green: '#16796E', blue: '#4F6EBC', amber: '#A86C16', violet: '#7659AA' } as Record<string, string>)[item.tone] }]}>{item.icon}</Text></View><View style={{ flex: 1, minWidth: 0 }}><Text style={styles.shortcutTitle}>{item.title}</Text><Text style={styles.shortcutSub}>{item.subtitle}</Text></View><Text style={styles.shortcutArrow}>›</Text></TouchableOpacity>)}</View>
    <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Vue d’ensemble</Text></View>
    <View style={styles.metricGrid}><Metric label="Élèves actifs" value={dashboard ? String(dashboard.students?.active ?? '—') : '…'} icon="É" tone="green" /><Metric label="Encaissements du mois" value={dashboard?.finance ? money(dashboard.finance.received_cents) : '—'} icon="↗" tone="blue" /><Metric label="Décaissements du mois" value={dashboard?.finance ? money(dashboard.finance.spent_cents) : '—'} icon="↘" tone="amber" /><Metric label="Solde net du mois" value={dashboard?.finance ? money(dashboard.finance.net_cents) : '—'} icon="=" tone="violet" /></View>
    {!dashboard ? <ActivityIndicator color={C.green} /> : null}
  </>;
}
