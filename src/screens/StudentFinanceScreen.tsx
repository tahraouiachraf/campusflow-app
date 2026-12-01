import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import type { ApiStudent } from '../api';
import type { StudentFinance } from '../types';
import { styles } from '../theme';
import { money } from '../api';
import { Metric, Panel } from '../components/Shared';

export function StudentFinanceScreen({ student, finance, receiptBusy, onSaveReceipt, onShareReceipt }: { student: ApiStudent; finance: StudentFinance | null; receiptBusy: string | null; onSaveReceipt: (payment: StudentFinance['payments']['items'][number]) => void; onShareReceipt: (payment: StudentFinance['payments']['items'][number]) => void }) {
  if (!finance) return <View style={styles.loadingInline}><ActivityIndicator /><Text style={styles.help}>Chargement du dossier de {student.first_name} {student.last_name}…</Text></View>;

  return <>
    <Text style={styles.muted}>{student.first_name} {student.last_name} · {student.classroom ?? 'Classe non définie'} · {student.reference}</Text>
    <View style={styles.metricGrid}>
      <Metric label="Total facturé" value={money(finance.summary.invoiced_cents)} icon="▤" tone="blue" />
      <Metric label="Total réglé" value={money(finance.summary.paid_cents)} icon="✓" tone="green" />
      <Metric label="Solde restant" value={money(finance.summary.balance_cents)} icon="!" tone="amber" />
    </View>
    <Panel title={`Factures · ${finance.invoices.length}`}>
      {finance.invoices.map(invoice => <View key={invoice.number} style={styles.listRow}>
        <View style={styles.panelHeading}><Text style={styles.listTitle}>{invoice.number}</Text><Text style={styles.listMeta}>{invoice.status}</Text></View>
        <Text style={styles.listMeta}>{invoice.periods.length ? invoice.periods.join(' · ') : 'Période non précisée'}</Text>
        <Text style={styles.listMeta}>Facturé {money(invoice.total_cents)} · Réglé {money(invoice.paid_cents)} · Reste {money(invoice.balance_cents)}</Text>
      </View>)}
      {!finance.invoices.length ? <Text style={styles.empty}>Aucune facture pour cette année scolaire.</Text> : null}
    </Panel>
    <Panel title={`Historique des paiements · ${finance.payments.items.length}`}>
      {finance.payments.items.map((payment, index) => {
        const cancelled = Boolean(payment.cancelled_at || payment.cancellation_reason);
        return <View key={`${payment.number}-${index}`} style={styles.listRow}>
          <View style={styles.panelHeading}><Text style={styles.listTitle}>{payment.number}</Text><Text style={[styles.listMeta, cancelled ? { color: '#b33b3b', fontWeight: '800' } : { color: '#117d72', fontWeight: '800' }]}>{cancelled ? 'Annulé' : money(payment.amount_cents)}</Text></View>
          <Text style={styles.listMeta}>{payment.paid_on} · {payment.method}{cancelled ? ` · Montant ${money(payment.amount_cents)}` : ''}</Text>
          {cancelled ? <Text style={[styles.listMeta, { color: '#9f3434' }]}>Motif : {payment.cancellation_reason || 'Non précisé'}</Text> : null}
          {!cancelled ? <View style={{ flexDirection: 'row', gap: 7 }}>
            <TouchableOpacity accessibilityRole="button" disabled={Boolean(receiptBusy)} onPress={() => onSaveReceipt(payment)} style={[styles.secondaryButton, { flex: 1 }]}><Text style={styles.secondaryText}>{receiptBusy === `${payment.number}:save` ? 'Préparation…' : 'Enregistrer en PDF'}</Text></TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" disabled={Boolean(receiptBusy)} onPress={() => onShareReceipt(payment)} style={[styles.secondaryButton, { flex: 1 }]}><Text style={styles.secondaryText}>{receiptBusy === `${payment.number}:share` ? 'Préparation…' : 'Partager le PDF'}</Text></TouchableOpacity>
          </View> : null}
        </View>;
      })}
      {!finance.payments.items.length ? <Text style={styles.empty}>Aucun paiement enregistré pour cette année scolaire.</Text> : null}
    </Panel>
  </>;
}
