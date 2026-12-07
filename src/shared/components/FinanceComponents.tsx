import React from 'react';
import { View } from 'react-native';
import { CampusIcon } from '../../components/CampusIcon';
import type { CampusIconName } from '../../components/CampusIcon';
import { C, resolveIconBackground, styles, tones } from '../../theme';
import { Text } from '../../i18n';

export function AppCard({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function AppSectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export function AppDivider() {
  return <View style={styles.profileDivider} accessibilityElementsHidden importantForAccessibility="no" />;
}

export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <AppCard><AppSectionTitle>{title}</AppSectionTitle>{children}</AppCard>;
}

export function Metric({ label, value, icon, tone }: { label: string; value: string; icon: string; tone: string }) { const iconName = ({ 'É':'children', '↗':'payments', '↘':'payments', '=':'report', '▤':'receipt', '✓':'shield', '!':'report', 'children':'children', 'school':'school' } as Record<string, CampusIconName>)[icon] ?? 'report'; return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: resolveIconBackground(tones[tone].bg) }]}><CampusIcon name={iconName} size={19} color={tones[tone].fg}/></View><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>; }

export function ActivityRow({ title, detail, amount }: { title: string; detail: string; amount: string }) { return <View style={styles.activityRow}><View style={styles.activityMark}><CampusIcon name="receipt" size={18} color={C.green}/></View><View style={{ flex: 1 }}><Text style={styles.activityTitle}>{title}</Text><Text style={styles.activityDetail}>{detail}</Text></View><Text style={styles.activityAmount}>{amount}</Text></View>; }
