import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Text, t, useLanguage } from '../i18n';
import { C, styles, tones } from '../theme';
import { money } from '../api';
import { CampusIcon } from './CampusIcon';
import type { CampusIconName } from './CampusIcon';

export function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <View style={styles.panel}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>; }

export function Metric({ label, value, icon, tone }: { label: string; value: string; icon: string; tone: string }) { const iconName = ({ 'É':'children', '↗':'payments', '↘':'payments', '=':'report', '▤':'receipt', '✓':'shield', '!':'report', 'children':'children', 'school':'school' } as Record<string, CampusIconName>)[icon] ?? 'report'; return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: tones[tone].bg }]}><CampusIcon name={iconName} size={19} color={tones[tone].fg}/></View><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>; }

export function ActivityRow({ title, detail, amount }: { title: string; detail: string; amount: string }) { return <View style={styles.activityRow}><View style={styles.activityMark}><CampusIcon name="receipt" size={18} color={C.green}/></View><View style={{ flex: 1 }}><Text style={styles.activityTitle}>{title}</Text><Text style={styles.activityDetail}>{detail}</Text></View><Text style={styles.activityAmount}>{amount}</Text></View>; }

export function LoadingOrEmpty({ loading }: { loading: boolean }) { const language = useLanguage(); return <View style={styles.loadingInline}>{loading ? <ActivityIndicator color={C.green} /> : <Text style={styles.empty}>{t(language,'Aucune donnée financière à afficher.')}</Text>}</View>; }
