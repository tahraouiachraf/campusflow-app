import React from 'react';
import { View } from 'react-native';
import { Text, t, useLanguage } from '@/i18n';
import type { FinanceReport } from '@/types';
import { styles } from '@/theme';
import { money } from '@/api';
import { ActivityRow, LoadingOrEmpty, Panel, SkeletonFadeIn } from '@/components/Shared';

export function FinanceScreen({ report, loading }: { report: FinanceReport | null; loading: boolean }) {
  const language = useLanguage();
  return <><Text style={styles.muted}>{t(language,'Encaissements et décaissements du mois sélectionné dans Rapports.')}</Text>{report ? <SkeletonFadeIn><><View style={styles.financeTotal}><Text style={styles.financeTotalLabel}>{t(language,'ENCAISSEMENTS DE LA PÉRIODE')}</Text><Text style={styles.financeTotalValue}>{money(report.received_cents)}</Text><Text style={styles.financeTotalFoot}>{t(language,'Différence nette : ')}{money(report.net_cents)}</Text></View><Panel title={t(language,'Mouvements par mode de paiement')}>{report.methods.map(method => <View key={method.key} style={styles.methodRow}><Text style={styles.listTitle}>{method.label}</Text><Text style={styles.listMeta}>{t(language,'Entrées')} {money(method.income_cents)} · {t(language,'Sorties')} {money(method.expense_cents)}</Text><Text style={styles.methodNet}>{t(language,'Différence')} {money(method.net_cents)}</Text></View>)}{!report.methods.length ? <Text style={styles.empty}>{t(language,'Aucun mouvement sur la période.')}</Text> : null}</Panel><Panel title={t(language,'Derniers encaissements')}>{report.receipts.items.slice(0, 10).map(item => <ActivityRow key={item.number} title={item.student} detail={`${item.number} · ${t(language,item.method)} · ${item.paid_on}`} amount={money(item.amount_cents)} />)}{!report.receipts.items.length ? <Text style={styles.empty}>{t(language,'Aucun encaissement sur la période.')}</Text> : null}</Panel></></SkeletonFadeIn> : <LoadingOrEmpty loading={loading} />}</>;
}
