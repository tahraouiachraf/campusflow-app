import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { C, styles, tones } from '../theme';
import { money } from '../api';

export function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <View style={styles.panel}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>; }

export function Metric({ label, value, icon, tone }: { label: string; value: string; icon: string; tone: string }) { return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: tones[tone].bg }]}><Text style={{ color: tones[tone].fg, fontWeight: '800' }}>{icon}</Text></View><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>; }

export function ActivityRow({ title, detail, amount }: { title: string; detail: string; amount: string }) { return <View style={styles.activityRow}><View style={styles.activityMark}><Text style={styles.activityMarkText}>↗</Text></View><View style={{ flex: 1 }}><Text style={styles.activityTitle}>{title}</Text><Text style={styles.activityDetail}>{detail}</Text></View><Text style={styles.activityAmount}>{amount}</Text></View>; }

export function LoadingOrEmpty({ loading }: { loading: boolean }) { return <View style={styles.loadingInline}>{loading ? <ActivityIndicator color={C.green} /> : <Text style={styles.empty}>Aucune donnée financière à afficher.</Text>}</View>; }
