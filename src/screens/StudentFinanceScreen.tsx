import React from 'react';
import { TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Text, useLanguage, t } from '../i18n';
import type { ApiStudent } from '../api';
import type { StudentFinance } from '../types';
import { styles } from '../theme';
import { money } from '../api';
import { initials } from '../utils';
import { Metric, Panel, SkeletonBlock, SkeletonRows } from '../components/Shared';
import { EmptyState } from '../components/EmptyState';

export function StudentFinanceScreen({ student, finance, loading, receiptBusy, onSaveReceipt, onShareReceipt }: { student: ApiStudent; finance: StudentFinance | null; loading: boolean; receiptBusy: string | null; onSaveReceipt: (payment: StudentFinance['payments']['items'][number]) => void; onShareReceipt: (payment: StudentFinance['payments']['items'][number]) => void }) {
  const { width } = useWindowDimensions();
  const language = useLanguage();
  const narrow = width < 390;
  if (!finance && loading) return <View style={{ gap: 18 }}><View style={[styles.panel, { gap: 12 }]}><SkeletonBlock width="56%" height={18}/><SkeletonBlock width="72%" height={12}/><SkeletonRows count={3}/></View><View style={{ flexDirection: 'row', gap: 12 }}>{[0, 1, 2].map(item => <View key={item} style={[styles.panel, { flex: 1, gap: 12 }]}><SkeletonBlock width="70%" height={11}/><SkeletonBlock width="85%" height={17}/></View>)}</View><View style={[styles.panel, { gap: 14 }]}><SkeletonBlock width="44%" height={16}/><SkeletonRows count={3}/></View></View>;
  if (!finance) return <Panel title={t(language,'Dossier financier')}><EmptyState icon="payments" title="Aucune donnée financière à afficher." /></Panel>;

  return <>
    <View style={styles.panel}><View style={styles.studentProfile}><View style={styles.studentProfileAvatar}><Text style={styles.studentProfileInitial}>{initials(`${student.first_name} ${student.last_name}`)}</Text></View><View style={{ flex: 1, minWidth: 0 }}><Text style={styles.studentProfileName} numberOfLines={2}>{student.first_name} {student.last_name}</Text><Text style={styles.studentProfileMeta} numberOfLines={2}>{student.classroom ?? t(language,'Classe non définie')} · {student.reference}</Text></View></View></View>
    <View style={styles.metricGrid}>
      <Metric label={t(language,'Total facturé')} value={money(finance.summary.invoiced_cents)} icon="▤" tone="blue" />
      <Metric label={t(language,'Total réglé')} value={money(finance.summary.paid_cents)} icon="✓" tone="green" />
      <Metric label={t(language,'Solde restant')} value={money(finance.summary.balance_cents)} icon="!" tone="amber" />
    </View>
    <Panel title={`${t(language,'Factures')} · ${finance.invoices.length}`}>
      {finance.invoices.map(invoice => <View key={invoice.number} style={styles.listRow}>
        <View style={styles.panelHeading}><Text style={styles.listTitle}>{invoice.number}</Text><Text style={styles.listMeta}>{invoice.status}</Text></View>
        <Text style={styles.listMeta}>{invoice.periods.length ? invoice.periods.join(' · ') : 'Période non précisée'}</Text>
        <Text style={styles.listMeta}>{t(language,'Facturé ')}{money(invoice.total_cents)} · {t(language,'Réglé ')}{money(invoice.paid_cents)} · {t(language,'Reste ')}{money(invoice.balance_cents)}</Text>
      </View>)}
      {!finance.invoices.length ? <EmptyState icon="payments" title="Aucune facture pour cette année scolaire." /> : null}
    </Panel>
    <Panel title={`${t(language,'Historique des paiements')} · ${finance.payments.items.length}`}>
      {finance.payments.items.map((payment, index) => {
        const cancelled = Boolean(payment.cancelled_at || payment.cancellation_reason);
        return <View key={`${payment.number}-${index}`} style={styles.listRow}>
          <View style={styles.panelHeading}><Text style={styles.listTitle}>{payment.number}</Text><Text style={[styles.listMeta, cancelled ? { color: '#b33b3b', fontWeight: '800' } : { color: '#117d72', fontWeight: '800' }]}>{cancelled ? t(language,'Annulé') : money(payment.amount_cents)}</Text></View>
          <Text style={styles.listMeta}>{payment.paid_on} · {t(language,payment.method)}{cancelled ? ` · ${t(language,'Montant ')}${money(payment.amount_cents)}` : ''}</Text>
          {cancelled ? <Text style={[styles.listMeta, { color: '#9f3434' }]}>{t(language,'Motif : ')}{payment.cancellation_reason || t(language,'Non précisé')}</Text> : null}
          {!cancelled ? <View style={{ flexDirection: narrow ? 'column' : 'row', gap: 8 }}>
            <TouchableOpacity accessibilityRole="button" disabled={Boolean(receiptBusy)} onPress={() => onSaveReceipt(payment)} style={[styles.secondaryButton, narrow ? { width: '100%' } : { flex: 1 }]}><Text style={styles.secondaryText}>{receiptBusy === `${payment.number}:save` ? t(language,'Préparation…') : t(language,'Enregistrer en PDF')}</Text></TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" disabled={Boolean(receiptBusy)} onPress={() => onShareReceipt(payment)} style={[styles.secondaryButton, narrow ? { width: '100%' } : { flex: 1 }]}><Text style={styles.secondaryText}>{receiptBusy === `${payment.number}:share` ? t(language,'Préparation…') : t(language,'Partager le PDF')}</Text></TouchableOpacity>
          </View> : null}
        </View>;
      })}
      {!finance.payments.items.length ? <EmptyState icon="payments" title="Aucun paiement enregistré pour cette année scolaire." /> : null}
    </Panel>
  </>;
}
