import React from 'react';
import { TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Text, useLanguage, t } from '@/i18n';
import type { ApiStudent } from '@/api';
import type { StudentFinance } from '@/types';
import { styles } from '@/theme';
import { money } from '@/api';
import { initials } from '@/utils';
import { FinanceLoadingSkeleton, Metric, Panel, SkeletonFadeIn } from '@/components/Shared';
import { EmptyState } from '@/components/EmptyState';
import { MonthlyFinanceGrid } from '@/features/finance/components/MonthlyFinanceGrid';
import { SchoolProfileCard } from '@/components/SchoolProfileCard';

export function StudentFinanceScreen({ student, finance, loading, hasError = false, receiptBusy, onSaveReceipt, onShareReceipt, darkMode = false, students = [], studentTotal = 1, studentsLoading = false, studentsError = false, yearName = '', onStudentSelect, onViewAll }: { student: ApiStudent; finance: StudentFinance | null; loading: boolean; hasError?: boolean; receiptBusy: string | null; onSaveReceipt: (payment: StudentFinance['payments']['items'][number]) => void; onShareReceipt: (payment: StudentFinance['payments']['items'][number]) => void; darkMode?: boolean; students?: ApiStudent[]; studentTotal?: number; studentsLoading?: boolean; studentsError?: boolean; yearName?: string; onStudentSelect?: (student: ApiStudent) => void; onViewAll?: () => void }) {
  const { width } = useWindowDimensions();
  const language = useLanguage();
  const narrow = width < 390;
  const paymentStatusColors = darkMode ? { cancelled: '#FF9B9B', active: '#69D8A5', reason: '#FFB6B6' } : { cancelled: '#B33B3B', active: '#117D72', reason: '#9F3434' };
  if (!finance && loading && !hasError) return <FinanceLoadingSkeleton />;
  if (!finance) return <Panel title={t(language,'Dossier financier')}>{hasError ? null : <EmptyState icon="payments" title="Aucune donnée financière à afficher." />}</Panel>;

  return <SkeletonFadeIn>
    {studentTotal > 1 ? <SchoolProfileCard student={student} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading} error={studentsError} onSelect={onStudentSelect ?? (() => undefined)} onViewAll={onViewAll ?? (() => undefined)} /> : null}
    <View style={styles.panel}><View style={styles.studentProfile}><View style={styles.studentProfileAvatar}><Text style={styles.studentProfileInitial}>{initials(`${student.first_name} ${student.last_name}`)}</Text></View><View style={{ flex: 1, minWidth: 0 }}><Text style={styles.studentProfileName} numberOfLines={2}>{student.first_name} {student.last_name}</Text><Text style={styles.studentProfileMeta} numberOfLines={2}>{student.classroom ?? t(language,'Classe non définie')} · {student.reference}</Text></View></View></View>
    <View style={styles.metricGrid}>
      <Metric label={t(language,'Total facturé')} value={money(finance.summary.invoiced_cents)} icon="▤" tone="blue" />
      <Metric label={t(language,'Total réglé')} value={money(finance.summary.paid_cents)} icon="✓" tone="green" />
      <Metric label={t(language,'Solde restant')} value={money(finance.summary.balance_cents)} icon="!" tone="amber" />
    </View>
    <MonthlyFinanceGrid finance={finance} darkMode={darkMode} />
    <Panel title={`${t(language,'Historique des paiements')} · ${finance.payments.items.length}`}>
      {finance.payments.items.map((payment, index) => {
        const cancelled = Boolean(payment.cancelled_at || payment.cancellation_reason);
        return <View key={`${payment.number}-${index}`} style={styles.listRow}>
          <View style={styles.panelHeading}><Text style={styles.listTitle}>{payment.number}</Text><Text style={[styles.listMeta, { color: cancelled ? paymentStatusColors.cancelled : paymentStatusColors.active, fontWeight: '800' }]}>{cancelled ? t(language,'Annulé') : money(payment.amount_cents)}</Text></View>
          <Text style={styles.listMeta}>{payment.paid_on} · {t(language,payment.method)}{cancelled ? ` · ${t(language,'Montant ')}${money(payment.amount_cents)}` : ''}</Text>
          {cancelled ? <Text style={[styles.listMeta, { color: paymentStatusColors.reason }]}>{t(language,'Motif : ')}{payment.cancellation_reason || t(language,'Non précisé')}</Text> : null}
          {!cancelled ? <View style={{ flexDirection: narrow ? 'column' : 'row', gap: 8 }}>
            <TouchableOpacity accessibilityRole="button" disabled={Boolean(receiptBusy)} onPress={() => onSaveReceipt(payment)} style={[styles.secondaryButton, narrow ? { width: '100%' } : { flex: 1 }]}><Text style={styles.secondaryText}>{receiptBusy === `${payment.number}:save` ? t(language,'Préparation…') : t(language,'Enregistrer en PDF')}</Text></TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" disabled={Boolean(receiptBusy)} onPress={() => onShareReceipt(payment)} style={[styles.secondaryButton, narrow ? { width: '100%' } : { flex: 1 }]}><Text style={styles.secondaryText}>{receiptBusy === `${payment.number}:share` ? t(language,'Préparation…') : t(language,'Partager le PDF')}</Text></TouchableOpacity>
          </View> : null}
        </View>;
      })}
      {!finance.payments.items.length ? <EmptyState icon="payments" title="Aucun paiement enregistré pour cette année scolaire." /> : null}
    </Panel>
  </SkeletonFadeIn>;
}
