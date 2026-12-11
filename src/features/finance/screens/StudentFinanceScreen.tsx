import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CampusIcon } from '@/components/CampusIcon';
import { EmptyState } from '@/components/EmptyState';
import { FinanceLoadingSkeleton } from '@/components/Shared';
import { money } from '@/api';
import type { ApiStudent } from '@/api';
import { Text, t, useLanguage } from '@/i18n';
import { getFinancePalette } from '@/theme';
import { initials } from '@/utils';
import type { StudentFinance, StudentFinanceInvoice } from '@/types';
import { buildMonthlyPayments, filterMonthlyPayments, getMonthlyFilterCounts } from '../monthlyPayments';
import type { FinanceFilter, MonthlyPayment, MonthlyPaymentStatus, NonMonthlyPaymentGroup } from '../monthlyPayments';

type Payment = StudentFinance['payments']['items'][number];
type Props = {
  student: ApiStudent;
  students: ApiStudent[];
  studentTotal: number;
  onStudentSelect: (student: ApiStudent) => void;
  yearName: string;
  finance: StudentFinance | null;
  loading: boolean;
  hasError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  darkMode: boolean;
  scopeKey: string;
};

const statusText: Record<MonthlyPaymentStatus, string> = {
  paid: 'Réglé', partial: 'Partiellement réglé', unpaid: 'À régler', overdue: 'En retard', upcoming: 'À venir', unavailable: 'Donnée indisponible', noInvoice: 'Aucun appel',
};

export function StudentFinanceScreen({ student, students, studentTotal, onStudentSelect, yearName, finance, loading, hasError = false, errorMessage = '', onRetry, darkMode, scopeKey }: Props) {
  const language = useLanguage();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const palette = getFinancePalette(darkMode);
  const [filter, setFilter] = useState<FinanceFilter>('all');
  const [activeTab, setActiveTab] = useState<'monthly' | 'history'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState<MonthlyPayment | NonMonthlyPaymentGroup | null>(null);
  React.useEffect(() => { setSelectedMonth(null); }, [scopeKey]);
  const narrow = width < 360;
  const languageCode = language === 'en' ? 'en' : 'fr';

  if (!finance && loading) return <FinanceLoadingSkeleton />;
  if (!finance) return <View style={[ui.emptyWrap, { backgroundColor: palette.surface, borderColor: palette.border }]}>{hasError ? <><EmptyState icon="payments" title={errorMessage || t(language, 'Situation financière indisponible.')} /><TouchableOpacity accessibilityRole="button" onPress={onRetry} style={ui.retryButton}><Text style={[ui.retryText, { color: palette.accent }]}>{t(language, 'Réessayer')}</Text></TouchableOpacity></> : <EmptyState icon="payments" title={t(language, 'Aucune donnée financière à afficher.')} />}</View>;

  const { months, nonMonthly } = buildMonthlyPayments(finance, yearName, languageCode);
  const counts = getMonthlyFilterCounts(months);
  const visibleMonths = filterMonthlyPayments(months, filter);
  const invoiceCount = finance.invoices.filter(invoice => invoice.status === 'issued').length;
  const canShowProgress = Number.isFinite(finance.summary.invoiced_cents) && Number.isFinite(finance.summary.paid_cents) && finance.summary.invoiced_cents > 0;
  const paidRatio = canShowProgress ? Math.max(0, Math.min(1, finance.summary.paid_cents / finance.summary.invoiced_cents)) : 0;
  const globalAmountsAvailable = Number.isFinite(finance.summary.invoiced_cents) && Number.isFinite(finance.summary.paid_cents) && Number.isFinite(finance.summary.balance_cents);
  const globalStatus: MonthlyPaymentStatus = !globalAmountsAvailable ? 'unavailable' : invoiceCount === 0 || finance.summary.invoiced_cents <= 0
    ? 'noInvoice'
    : finance.summary.balance_cents <= 0 ? 'paid'
      : finance.summary.paid_cents > 0 ? 'partial' : 'unpaid';
  const gridRows: (MonthlyPayment | null)[][] = [];
  for (let i = 0; i < visibleMonths.length; i += 2) gridRows.push([visibleMonths[i], visibleMonths[i + 1] ?? null]);

  return <View style={{ gap: 16 }}>
    {hasError ? <View style={[ui.financeError, { backgroundColor: palette.dangerSoft, borderColor: palette.border }]}><Text style={[ui.smallMuted, { color: palette.danger, flex: 1 }]}>{errorMessage || t(language, 'Situation financière indisponible.')}</Text><TouchableOpacity accessibilityRole="button" onPress={onRetry}><Text style={[ui.retryText, { color: palette.accent }]}>{t(language, 'Réessayer')}</Text></TouchableOpacity></View> : null}
    <LinearGradient colors={palette.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[ui.studentCard, { borderColor: palette.studentCard.border }]}>
      <View pointerEvents="none" style={[ui.profileOrb, { borderColor: palette.studentCard.orbBorder }]} />
      <View pointerEvents="none" style={[ui.profileOrbSmall, { backgroundColor: palette.studentCard.orbSmall }]} />
      <View style={ui.profileTop}>
        <View style={[ui.avatarRing, { borderColor: palette.studentCard.avatarRing }]}><View style={[ui.avatar, { backgroundColor: palette.studentCard.avatar }]}><Text style={[ui.avatarText, { color: palette.studentCard.white }]}>{initials(`${student.first_name} ${student.last_name}`)}</Text></View></View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[ui.studentName, { color: palette.studentCard.white }]} numberOfLines={1}>{student.first_name} {student.last_name}</Text>
          <Text style={[ui.studentMeta, { color: palette.studentCard.meta }]} numberOfLines={1}>{student.classroom ?? t(language, 'Classe non définie')} · {student.reference}</Text>
          <Text style={[ui.yearLabel, { color: palette.studentCard.year }]} numberOfLines={1}>{t(language, 'Année scolaire')} · {yearName}</Text>
        </View>
        <View style={[ui.schoolGlyph, { borderColor: palette.studentCard.glyphBorder, backgroundColor: palette.studentCard.glyphBackground }]}><CampusIcon name="school" size={22} color={palette.studentCard.white} /></View>
      </View>
      {studentTotal > 1 && students.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={ui.studentChips}>
        {students.map(item => { const active = item.enrollment_id === student.enrollment_id; return <TouchableOpacity key={item.enrollment_id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => onStudentSelect(item)} style={[ui.studentChip, { backgroundColor: active ? palette.studentCard.chipActive : palette.studentCard.chip, borderColor: active ? palette.studentCard.chipActive : palette.studentCard.chipBorder }]}>
          <Text numberOfLines={1} style={[ui.studentChipText, { color: active ? palette.studentCard.chipActiveText : palette.studentCard.white }, active && ui.studentChipTextActive]}>{item.first_name} {item.last_name}</Text>
        </TouchableOpacity>; })}
      </ScrollView> : null}
    </LinearGradient>

    <View style={[ui.metrics, narrow && { gap: 7 }]}>
      <FinanceMetric label={t(language, 'Total facturé')} value={moneyOrDash(finance.summary.invoiced_cents)} icon="receipt" color={palette.accent} palette={palette} narrow={narrow} />
      <FinanceMetric label={t(language, 'Total réglé')} value={moneyOrDash(finance.summary.paid_cents)} icon="check" color={palette.success} palette={palette} narrow={narrow} />
      <FinanceMetric label={t(language, 'Solde restant')} value={moneyOrDash(finance.summary.balance_cents)} icon="payments" color={palette.warning} palette={palette} narrow={narrow} />
    </View>

    <View style={[ui.statusCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={ui.statusHead}>
        <View style={{ flex: 1, minWidth: 0 }}><Text style={[ui.sectionTitle, { color: palette.title }]}>{t(language, 'Situation globale')}</Text><Text style={[ui.statusSub, { color: palette.muted }]}>{t(language, statusText[globalStatus])}</Text></View>
        <StatusPill status={globalStatus} palette={palette} language={language} />
      </View>
      {canShowProgress ? <><View style={[ui.progressTrack, { backgroundColor: palette.track }]}><View style={[ui.progressFill, { width: `${Math.round(paidRatio * 100)}%`, backgroundColor: palette.accent }]} /></View><View style={ui.progressLabels}><Text style={[ui.smallMuted, { color: palette.muted }]}>{t(language, 'Progression')}</Text><Text style={[ui.progressValue, { color: palette.title }]}>{Math.round(paidRatio * 100)}%</Text></View></> : null}
    </View>

    <View style={[ui.tabRail, { backgroundColor: palette.surfaceElevated, borderColor: palette.border }]}>
      <FinanceTab active={activeTab === 'monthly'} label={`${t(language, 'Paiements mensuels')} · ${months.length}`} onPress={() => setActiveTab('monthly')} palette={palette} />
      <FinanceTab active={activeTab === 'history'} label={`${t(language, 'Historique')} · ${finance.payments.items.length}`} onPress={() => setActiveTab('history')} palette={palette} />
    </View>

    {activeTab === 'monthly' ? <>
      <View style={ui.filterRow}>
        <FinanceFilterButton label={t(language, 'Tous')} count={counts.all} active={filter === 'all'} onPress={() => setFilter('all')} palette={palette} />
        <FinanceFilterButton label={t(language, 'Réglés')} count={counts.paid} active={filter === 'paid'} onPress={() => setFilter('paid')} palette={palette} />
        <FinanceFilterButton label={t(language, 'À payer')} count={counts.due} active={filter === 'due'} onPress={() => setFilter('due')} palette={palette} />
      </View>
      {visibleMonths.length ? <View style={[ui.monthGrid, narrow && { columnGap: 8 }]}>
        {gridRows.map((row, index) => <View key={`row-${index}`} style={ui.monthRow}>
          {row.map((month, cellIndex) => month ? <MonthCard key={month.key} month={month} current={isCurrentMonth(month.key)} palette={palette} language={language} onPress={() => setSelectedMonth(month)} /> : <View key={`empty-${cellIndex}`} style={ui.monthCell} />)}
        </View>)}
      </View> : <View style={[ui.emptyInline, { backgroundColor: palette.surface, borderColor: palette.border }]}><Text style={[ui.smallMuted, { color: palette.muted }]}>{t(language, filter === 'paid' ? 'Aucun mois réglé.' : filter === 'due' ? 'Aucun montant à payer.' : 'Aucune mensualité disponible.')}</Text></View>}
      {nonMonthly.map(group => <NonMonthlyCard key={group.key} group={group} palette={palette} language={language} onPress={() => setSelectedMonth(group)} />)}
    </> : <PaymentHistory payments={finance.payments.items} palette={palette} language={language} />}

    <MonthDetailModal month={selectedMonth} visible={Boolean(selectedMonth)} onClose={() => setSelectedMonth(null)} palette={palette} language={language} bottomInset={insets.bottom} />
  </View>;
}

function moneyOrDash(value: number | null | undefined) { return Number.isFinite(value) ? money(value) : '—'; }

function FinanceMetric({ label, value, icon, color, palette, narrow }: { label: string; value: string; icon: 'receipt' | 'check' | 'payments'; color: string; palette: ReturnType<typeof getFinancePalette>; narrow: boolean }) {
  return <View style={[ui.metricCard, { backgroundColor: palette.surface, borderColor: palette.border, paddingHorizontal: narrow ? 8 : 10 }]}>
    <View style={[ui.metricIcon, { backgroundColor: palette.accentSoft }]}><CampusIcon name={icon} size={17} color={color} /></View>
    <Text style={[ui.metricLabel, { color: palette.muted }]} numberOfLines={2}>{label}</Text>
    <Text style={[ui.metricValue, { color: palette.title, fontSize: narrow ? 12 : 13 }]} numberOfLines={2} adjustsFontSizeToFit>{value}</Text>
  </View>;
}

function FinanceTab({ active, label, onPress, palette }: { active: boolean; label: string; onPress: () => void; palette: ReturnType<typeof getFinancePalette> }) {
  return <TouchableOpacity accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={onPress} style={[ui.tab, active && { backgroundColor: palette.accentSoft }]}>
    <Text numberOfLines={1} adjustsFontSizeToFit style={[ui.tabText, { color: active ? palette.accent : palette.muted }, active && { fontWeight: '700' }]}>{label}</Text>
  </TouchableOpacity>;
}

function FinanceFilterButton({ label, count, active, onPress, palette }: { label: string; count: number; active: boolean; onPress: () => void; palette: ReturnType<typeof getFinancePalette> }) {
  return <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={[ui.filterButton, { borderColor: active ? palette.accent : palette.border, backgroundColor: active ? palette.accentSoft : palette.surface }]}>
    <Text numberOfLines={1} style={[ui.filterText, { color: active ? palette.accent : palette.muted }, active && { fontWeight: '700' }]}>{label}</Text><Text style={[ui.filterCount, { color: active ? palette.accent : palette.muted }]}>{count}</Text>
  </TouchableOpacity>;
}

function StatusPill({ status, palette, language }: { status: MonthlyPaymentStatus; palette: ReturnType<typeof getFinancePalette>; language: 'fr' | 'en' }) {
  const color = status === 'paid' ? palette.success : status === 'partial' ? palette.warning : status === 'unpaid' || status === 'overdue' ? palette.danger : palette.neutral;
  const background = status === 'paid' ? palette.successSoft : status === 'partial' ? palette.warningSoft : status === 'unpaid' || status === 'overdue' ? palette.dangerSoft : palette.neutralSoft;
  const icon = status === 'paid' ? 'check' : 'calendar';
  return <View style={[ui.statusPill, { backgroundColor: background }]}><CampusIcon name={icon} size={13} color={color} /><Text style={[ui.statusPillText, { color }]} numberOfLines={1}>{t(language, statusText[status])}</Text></View>;
}

function MonthCard({ month, current, palette, language, onPress }: { month: MonthlyPayment; current: boolean; palette: ReturnType<typeof getFinancePalette>; language: 'fr' | 'en'; onPress: () => void }) {
  const services = getServices(month.invoices);
  return <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${month.label}, ${month.status === 'unavailable' ? '—' : money(month.totalCents)}`} onPress={onPress} style={[ui.monthCell, ui.monthCard, { backgroundColor: palette.surface, borderColor: current ? palette.accent : palette.border }, current && { borderWidth: 1.5 }]}>
    <View style={ui.monthHead}><Text style={[ui.monthTitle, { color: palette.title }]} numberOfLines={1} adjustsFontSizeToFit>{month.label}</Text><StatusPill status={month.status} palette={palette} language={language} /></View>
    {services.length ? <View style={ui.serviceList}>{services.slice(0, 2).map((item, index) => <ServiceRow key={`${month.key}-${index}`} item={item} palette={palette} />)}</View> : <Text style={[ui.noService, { color: palette.muted }]} numberOfLines={1}>{t(language, month.invoices.length ? 'Prestations non détaillées' : 'Aucun appel de fonds')}</Text>}
    <View style={[ui.monthTotalRow, { borderTopColor: palette.border }]}><Text style={[ui.monthTotalLabel, { color: palette.muted }]}>{t(language, 'Total du mois')}</Text><Text style={[ui.monthTotal, { color: palette.title }]} numberOfLines={1} adjustsFontSizeToFit>{month.status === 'unavailable' ? '—' : money(month.totalCents)}</Text></View>
  </TouchableOpacity>;
}

function NonMonthlyCard({ group, palette, language, onPress }: { group: NonMonthlyPaymentGroup; palette: ReturnType<typeof getFinancePalette>; language: 'fr' | 'en'; onPress: () => void }) {
  return <TouchableOpacity accessibilityRole="button" onPress={onPress} style={[ui.nonMonthlyCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
    <View style={[ui.metricIcon, { backgroundColor: palette.accentSoft }]}><CampusIcon name="receipt" size={18} color={palette.accent} /></View>
    <View style={{ flex: 1 }}><Text style={[ui.monthTitle, { color: palette.title }]}>{group.label}</Text><Text style={[ui.smallMuted, { color: palette.muted }]}>{group.invoices.length} · {t(language, 'facture(s)')}</Text></View>
    <Text style={[ui.monthTotal, { color: palette.title }]}>{group.invoices.some(invoice => !Number.isFinite(invoice.total_cents) || !Number.isFinite(invoice.paid_cents) || !Number.isFinite(invoice.balance_cents)) ? '—' : money(group.totalCents)}</Text>
  </TouchableOpacity>;
}

function ServiceRow({ item, palette }: { item: { label: string; total: number | null }; palette: ReturnType<typeof getFinancePalette> }) {
  const icon = serviceIcon(item.label);
  return <View style={ui.serviceRow}><CampusIcon name={icon} size={13} color={palette.accent} /><Text style={[ui.serviceLabel, { color: palette.muted }]} numberOfLines={1}>{item.label}</Text>{item.total !== null ? <Text style={[ui.serviceAmount, { color: palette.title }]} numberOfLines={1} adjustsFontSizeToFit>{money(item.total)}</Text> : null}</View>;
}

function PaymentHistory({ payments, palette, language }: { payments: Payment[]; palette: ReturnType<typeof getFinancePalette>; language: 'fr' | 'en' }) {
  const sorted = [...payments].sort((a, b) => b.paid_on.localeCompare(a.paid_on));
  if (!sorted.length) return <View style={[ui.emptyInline, { backgroundColor: palette.surface, borderColor: palette.border }]}><EmptyState icon="payments" title={t(language, 'Aucun paiement enregistré pour cette année scolaire.')} /></View>;
  return <View style={[ui.historyList, { backgroundColor: palette.surface, borderColor: palette.border }]}>
    {sorted.map((payment, index) => <PaymentHistoryCard key={`${payment.number}-${index}`} payment={payment} last={index === sorted.length - 1} palette={palette} language={language} />)}
  </View>;
}

function PaymentHistoryCard({ payment, last, palette, language }: { payment: Payment; last: boolean; palette: ReturnType<typeof getFinancePalette>; language: 'fr' | 'en' }) {
  const cancelled = Boolean(payment.cancelled_at || payment.cancellation_reason);
  return <View style={[ui.paymentRow, !last && { borderBottomColor: palette.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
    <View style={[ui.paymentIcon, { backgroundColor: cancelled ? palette.dangerSoft : palette.successSoft }]}><CampusIcon name={cancelled ? 'close' : 'check'} size={17} color={cancelled ? palette.danger : palette.success} /></View>
    <View style={{ flex: 1, minWidth: 0 }}><Text style={[ui.historyTitle, { color: palette.title }]} numberOfLines={1}>{payment.number}</Text><Text style={[ui.historyMeta, { color: palette.muted }]} numberOfLines={2}>{formatDate(payment.paid_on, language)} · {t(language, payment.method)}</Text>{cancelled ? <Text style={[ui.historyMeta, { color: palette.danger }]} numberOfLines={2}>{t(language, 'Annulé')}{payment.cancellation_reason ? ` · ${payment.cancellation_reason}` : ''}</Text> : null}</View>
    <Text style={[ui.historyAmount, { color: cancelled ? palette.muted : palette.title }]}>{moneyOrDash(payment.amount_cents)}</Text>
  </View>;
}

function MonthDetailModal({ month, visible, onClose, palette, language, bottomInset }: { month: MonthlyPayment | NonMonthlyPaymentGroup | null; visible: boolean; onClose: () => void; palette: ReturnType<typeof getFinancePalette>; language: 'fr' | 'en'; bottomInset: number }) {
  if (!month) return null;
  const status = 'status' in month ? month.status : null;
  const isMonthly = 'status' in month;
  const invoices = month.invoices;
  const services = getServices(invoices);
  const amountsAvailable = invoices.every(invoice => Number.isFinite(invoice.total_cents) && Number.isFinite(invoice.paid_cents) && Number.isFinite(invoice.balance_cents));
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <View style={[ui.modalOverlay, { backgroundColor: palette.modalBackdrop }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} onPress={onClose} style={StyleSheet.absoluteFill} />
      <View style={[ui.sheet, { backgroundColor: palette.surface, borderColor: palette.border, paddingBottom: Math.max(18, bottomInset + 12) }]}>
        <View style={[ui.sheetHandle, { backgroundColor: palette.border }]} />
        <View style={ui.sheetHeader}><View style={{ flex: 1 }}><Text style={[ui.sheetTitle, { color: palette.title }]}>{month.label}</Text><Text style={[ui.smallMuted, { color: palette.muted }]}>{t(language, 'Détail des paiements')}</Text></View><TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} onPress={onClose} style={[ui.closeButton, { backgroundColor: palette.neutralSoft }]}><CampusIcon name="close" size={18} color={palette.muted} /></TouchableOpacity></View>
        {status ? <View style={{ marginTop: 14 }}><StatusPill status={status} palette={palette} language={language} /></View> : null}
        <ScrollView style={{ maxHeight: 390 }} contentContainerStyle={{ paddingTop: 16, gap: 10 }}>
          <Text style={[ui.sectionTitle, { color: palette.title }]}>{t(language, 'Prestations')}</Text>
          {services.length ? services.map((item, index) => <View key={`service-${index}`} style={[ui.detailRow, { borderBottomColor: palette.border }]}><View style={[ui.detailIcon, { backgroundColor: palette.accentSoft }]}><CampusIcon name={serviceIcon(item.label)} size={17} color={palette.accent} /></View><Text style={[ui.detailLabel, { color: palette.title }]}>{item.label}</Text><Text style={[ui.detailAmount, { color: palette.title }]}>{item.total === null ? '—' : money(item.total)}</Text></View>) : <Text style={[ui.smallMuted, { color: palette.muted }]}>{t(language, invoices.length ? 'Prestations non détaillées' : 'Aucun appel de fonds')}</Text>}
          {invoices.map((invoice, index) => <InvoiceDetail key={invoice.id ?? `${invoice.number}-${index}`} invoice={invoice} palette={palette} language={language} />)}
        </ScrollView>
        <View style={[ui.sheetTotals, { borderTopColor: palette.border }]}><SummaryLine label={t(language, 'Total facturé')} value={'status' in month && month.status === 'unavailable' || !amountsAvailable ? '—' : money(month.totalCents)} palette={palette} /><SummaryLine label={t(language, 'Total réglé')} value={'status' in month && month.status === 'unavailable' || !amountsAvailable ? '—' : money(month.paidCents)} palette={palette} /><SummaryLine label={t(language, 'Solde restant')} value={'status' in month && month.status === 'unavailable' || !amountsAvailable ? '—' : money(month.balanceCents)} palette={palette} strong /></View>
        {isMonthly ? <Text style={[ui.detailFootnote, { color: palette.muted }]}>{t(language, 'Les règlements sont suivis dans l’historique des paiements.')}</Text> : null}
      </View>
    </View>
  </Modal>;
}

function InvoiceDetail({ invoice, palette, language }: { invoice: StudentFinanceInvoice; palette: ReturnType<typeof getFinancePalette>; language: 'fr' | 'en' }) {
  return <View style={[ui.invoiceDetail, { backgroundColor: palette.surfaceElevated, borderColor: palette.border }]}>
    <Text style={[ui.historyTitle, { color: palette.title }]}>{t(language, 'Détail de la facture')}</Text>
    {!!invoice.issued_on ? <Text style={[ui.historyMeta, { color: palette.muted }]}>{t(language, 'Émise le')} {formatDate(invoice.issued_on, language)}</Text> : null}
    {!!invoice.due_on ? <Text style={[ui.historyMeta, { color: palette.muted }]}>{t(language, 'Échéance')} · {formatDate(invoice.due_on, language)}</Text> : null}
    <SummaryLine label={t(language, 'Facturé')} value={moneyOrDash(invoice.total_cents)} palette={palette} />
    <SummaryLine label={t(language, 'Réglé')} value={moneyOrDash(invoice.paid_cents)} palette={palette} />
    <SummaryLine label={t(language, 'Reste')} value={moneyOrDash(invoice.balance_cents)} palette={palette} strong />
  </View>;
}

function SummaryLine({ label, value, palette, strong = false }: { label: string; value: string; palette: ReturnType<typeof getFinancePalette>; strong?: boolean }) {
  return <View style={ui.summaryLine}><Text style={[ui.summaryLabel, { color: palette.muted }, strong && { color: palette.title, fontWeight: '700' }]}>{label}</Text><Text style={[ui.summaryValue, { color: palette.title }, strong && { fontWeight: '800' }]}>{value}</Text></View>;
}

function getServices(invoices: StudentFinanceInvoice[]) {
  return invoices.filter(invoice => invoice.status === 'issued').flatMap(invoice => invoice.items ?? []).filter(item => item.label?.trim()).map(item => ({ label: item.label, total: Number.isFinite(item.total_cents) ? item.total_cents : Number.isFinite(item.unit_cents) && Number.isFinite(item.quantity) ? item.unit_cents * item.quantity : null }));
}
function serviceIcon(label: string): 'school' | 'transport' | 'payments' | 'report' | 'children' {
  const value = label.toLocaleLowerCase();
  if (/(transport|bus|navette)/.test(value)) return 'transport';
  if (/(cantine|repas|restaurant)/.test(value)) return 'payments';
  if (/(garderie|garde)/.test(value)) return 'children';
  if (/(scolar|enseignement|frais)/.test(value)) return 'school';
  return 'report';
}
function isCurrentMonth(key: string) { const now = new Date(); return key === `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`; }
function formatDate(value: string, language: 'fr' | 'en') {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

const ui = StyleSheet.create({
  studentCard: { minHeight: 112, padding: 16, borderRadius: 22, borderWidth: 1, overflow: 'hidden', justifyContent: 'center' },
  profileOrb: { position: 'absolute', width: 180, height: 180, borderRadius: 90, borderWidth: 1, right: -44, top: -93 },
  profileOrbSmall: { position: 'absolute', width: 104, height: 104, borderRadius: 52, right: -28, top: 20 },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarRing: { width: 58, height: 58, borderRadius: 20, padding: 3, borderWidth: 1 },
  avatar: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 17 },
  avatarText: { fontSize: 17, fontWeight: '800' },
  studentName: { fontSize: 16, fontWeight: '800' },
  studentMeta: { fontSize: 11, marginTop: 3 },
  yearLabel: { fontSize: 10, marginTop: 3, fontWeight: '600' },
  schoolGlyph: { width: 36, height: 36, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  studentChips: { paddingTop: 12, gap: 7 },
  studentChip: { maxWidth: 130, paddingVertical: 6, paddingHorizontal: 11, borderRadius: 14, borderWidth: 1 },
  studentChipText: { fontSize: 11, fontWeight: '600' },
  studentChipTextActive: { fontWeight: '800' },
  metrics: { flexDirection: 'row', gap: 9 },
  metricCard: { flex: 1, minWidth: 0, minHeight: 110, borderWidth: 1, borderRadius: 17, paddingVertical: 11, gap: 7, justifyContent: 'space-between' },
  metricIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  metricLabel: { fontSize: 10, lineHeight: 13, fontWeight: '600', minHeight: 25 },
  metricValue: { fontWeight: '800', letterSpacing: -0.25 },
  statusCard: { borderWidth: 1, borderRadius: 18, padding: 15, gap: 12 },
  statusHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionTitle: { fontSize: 14, fontWeight: '800' },
  statusSub: { fontSize: 11, marginTop: 4 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 5, paddingHorizontal: 8, borderRadius: 12, alignSelf: 'flex-start', maxWidth: 132 },
  statusPillText: { fontSize: 9, fontWeight: '700' },
  progressTrack: { height: 7, borderRadius: 6, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 6 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  smallMuted: { fontSize: 11, lineHeight: 16 },
  progressValue: { fontSize: 11, fontWeight: '800' },
  tabRail: { minHeight: 48, padding: 4, borderWidth: 1, borderRadius: 16, flexDirection: 'row', gap: 4 },
  tab: { flex: 1, minWidth: 0, borderRadius: 12, paddingHorizontal: 7, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 10, fontWeight: '600' },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterButton: { flex: 1, minWidth: 0, minHeight: 36, flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 6 },
  filterText: { fontSize: 11 },
  filterCount: { fontSize: 10, fontWeight: '700' },
  monthGrid: { gap: 10 },
  monthRow: { flexDirection: 'row', gap: 10 },
  monthCell: { flex: 1, minWidth: 0 },
  monthCard: { minHeight: 152, padding: 11, borderWidth: 1, borderRadius: 17, justifyContent: 'space-between', gap: 9 },
  monthHead: { gap: 7, alignItems: 'flex-start' },
  monthTitle: { fontSize: 13, fontWeight: '800' },
  serviceList: { gap: 7, flex: 1, justifyContent: 'center' },
  serviceRow: { minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 5 },
  serviceLabel: { fontSize: 9, flex: 1, minWidth: 0 },
  serviceAmount: { fontSize: 9, fontWeight: '700' },
  noService: { fontSize: 9, flex: 1, textAlignVertical: 'center' },
  monthTotalRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 7, gap: 3 },
  monthTotalLabel: { fontSize: 9 },
  monthTotal: { fontSize: 12, fontWeight: '800' },
  nonMonthlyCard: { minHeight: 66, borderWidth: 1, borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  financeError: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 14, padding: 12 },
  retryButton: { alignSelf: 'center', marginTop: 12, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 12 },
  retryText: { fontWeight: '700' },
  emptyInline: { minHeight: 76, borderWidth: 1, borderRadius: 16, padding: 15, alignItems: 'center', justifyContent: 'center' },
  emptyWrap: { borderWidth: 1, borderRadius: 20, padding: 16 },
  historyList: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 14 },
  paymentRow: { minHeight: 72, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  paymentIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  historyTitle: { fontSize: 12, fontWeight: '700' },
  historyMeta: { fontSize: 10, marginTop: 3 },
  historyAmount: { fontSize: 12, fontWeight: '800' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '82%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, paddingTop: 10, paddingHorizontal: 18 },
  sheetHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sheetTitle: { fontSize: 18, fontWeight: '800' },
  closeButton: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  detailRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: StyleSheet.hairlineWidth },
  detailIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  detailLabel: { flex: 1, fontSize: 12, fontWeight: '600' },
  detailAmount: { fontSize: 12, fontWeight: '700' },
  invoiceDetail: { borderWidth: 1, borderRadius: 14, padding: 12, gap: 6, marginTop: 4 },
  sheetTotals: { borderTopWidth: 1, paddingTop: 12, marginTop: 12, gap: 7 },
  summaryLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  summaryLabel: { fontSize: 11 },
  summaryValue: { fontSize: 11, fontWeight: '600' },
  detailFootnote: { fontSize: 9, lineHeight: 13, marginTop: 10 },
});
