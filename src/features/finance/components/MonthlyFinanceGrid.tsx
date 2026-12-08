import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CampusIcon, type CampusIconName } from '@/components/CampusIcon';
import { Text, t, useLanguage } from '@/i18n';
import { getStudentFinancePalette } from '@/theme';
import type { StudentFinance, StudentFinanceInvoice } from '@/types';
import { money } from '@/api';

type InvoicePeriod = { key: string; label: string; invoices: StudentFinanceInvoice[] };
type ServiceKind = keyof ReturnType<typeof getStudentFinancePalette>['services'];
type ServiceLine = { key: string; label: string; kind: ServiceKind; quantity: number; amountCents: number };
type StatusKind = keyof ReturnType<typeof getStudentFinancePalette>['statuses'];

const monthLabels = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

function periodName(key: string, language: 'fr' | 'en') {
  if (key === 'annual') return t(language, 'Frais annuels');
  const match = /^(\d{4})-(\d{2})$/.exec(key);
  if (!match) return key === 'unassigned' ? t(language, 'Période non précisée') : key;
  const month = Number(match[2]) - 1;
  if (month < 0 || month > 11) return key;
  const label = t(language, monthLabels[month]);
  return `${label.charAt(0).toLocaleUpperCase()}${label.slice(1)} ${match[1]}`;
}

function academicPeriods(year: StudentFinance['academic_year']): InvoicePeriod[] {
  if (!year?.starts_on || !year.ends_on) return [];
  const startMatch = /^(\d{4})-(\d{2})/.exec(year.starts_on);
  const endMatch = /^(\d{4})-(\d{2})/.exec(year.ends_on);
  if (!startMatch || !endMatch) return [];
  const start = new Date(Number(startMatch[1]), Number(startMatch[2]) - 1, 1);
  const end = new Date(Number(endMatch[1]), Number(endMatch[2]) - 1, 1);
  const periods: InvoicePeriod[] = [];
  for (const cursor = new Date(start); cursor <= end && periods.length < 24; cursor.setMonth(cursor.getMonth() + 1)) {
    periods.push({ key: `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`, label: '', invoices: [] });
  }
  return periods;
}

function buildPeriods(finance: StudentFinance, language: 'fr' | 'en'): InvoicePeriod[] {
  const periods = academicPeriods(finance.academic_year);
  const byKey = new Map(periods.map(period => [period.key, period]));
  const extra = new Map<string, InvoicePeriod>();
  for (const invoice of finance.invoices ?? []) {
    const keys = Array.isArray(invoice.periods) ? [...new Set(invoice.periods.filter(Boolean))] : [];
    const key = keys.length === 1 ? keys[0] : keys.length > 1 ? 'multiple' : 'unassigned';
    let period = byKey.get(key) ?? extra.get(key);
    if (!period) {
      period = { key, label: key === 'multiple' ? t(language, 'Plusieurs périodes') : periodName(key, language), invoices: [] };
      extra.set(key, period);
    }
    period.invoices.push(invoice);
  }
  return [...periods, ...[...extra.values()].sort((a, b) => a.key.localeCompare(b.key))].map(period => ({ ...period, label: period.label || periodName(period.key, language) }));
}

function kindForService(label: string): ServiceKind {
  const normalized = label.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (normalized.includes('transport') || normalized.includes('bus')) return 'transport';
  if (normalized.includes('cantine') || normalized.includes('repas') || normalized.includes('lunch')) return 'canteen';
  if (normalized.includes('garderie') || normalized.includes('garde') || normalized.includes('after school')) return 'care';
  if (normalized.includes('scolar') || normalized.includes('tuition') || normalized.includes('enseignement')) return 'schooling';
  return 'other';
}

function serviceLines(invoices: StudentFinanceInvoice[]): ServiceLine[] {
  const lines = new Map<string, ServiceLine>();
  for (const invoice of invoices) {
    if (invoice.status !== 'issued') continue;
    for (const item of invoice.items ?? []) {
      const amountCents = Number(item.total_cents) || 0;
      if (!item.label?.trim() || amountCents <= 0) continue;
      const key = `${kindForService(item.label)}:${item.label.trim().toLocaleLowerCase()}`;
      const existing = lines.get(key);
      if (existing) {
        existing.amountCents += amountCents;
        existing.quantity += Number(item.quantity) || 1;
      } else lines.set(key, { key, label: item.label.trim(), kind: kindForService(item.label), quantity: Number(item.quantity) || 1, amountCents });
    }
  }
  return [...lines.values()];
}

function invoiceStatus(invoice: StudentFinanceInvoice): StatusKind {
  if (invoice.status !== 'issued') return /cancel|void|annul/i.test(invoice.status) ? 'cancelled' : 'empty';
  if (invoice.balance_cents <= 0) return 'paid';
  if (invoice.paid_cents > 0) return 'partial';
  return 'due';
}

function periodStatus(period: InvoicePeriod): StatusKind {
  if (period.invoices.length === 0) return 'empty';
  const issued = period.invoices.filter(invoice => invoice.status === 'issued');
  if (!issued.length) return period.invoices.some(invoice => invoiceStatus(invoice) === 'cancelled') ? 'cancelled' : 'empty';
  if (issued.every(invoice => invoice.balance_cents <= 0)) return 'paid';
  if (issued.some(invoice => invoice.paid_cents > 0)) return 'partial';
  return 'due';
}

function statusLabel(status: StatusKind, language: 'fr' | 'en') {
  return t(language, ({ paid: 'Soldé', partial: 'Partiel', due: 'À régler', cancelled: 'Annulé', empty: 'Aucune facture' } as const)[status]);
}

function statusIcon(status: StatusKind): CampusIconName {
  return ({ paid: 'check', partial: 'receipt', due: 'calendar', cancelled: 'close', empty: 'receipt' } as const)[status];
}

const serviceIcons: Record<ServiceKind, CampusIconName> = { schooling: 'school', transport: 'transport', canteen: 'canteen', care: 'care', other: 'receipt' };

function financialTotals(invoices: StudentFinanceInvoice[]) {
  const issued = invoices.filter(invoice => invoice.status === 'issued');
  return {
    billed: issued.reduce((sum, invoice) => sum + (Number(invoice.total_cents) || 0), 0),
    paid: issued.reduce((sum, invoice) => sum + (Number(invoice.paid_cents) || 0), 0),
    balance: issued.reduce((sum, invoice) => sum + (Number(invoice.balance_cents) || 0), 0),
  };
}

export function MonthlyFinanceGrid({ finance, darkMode }: { finance: StudentFinance; darkMode: boolean }) {
  const language = useLanguage();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const palette = useMemo(() => getStudentFinancePalette(darkMode), [darkMode]);
  const styles = useMemo(() => createStyles(palette), [palette]);
  const periods = useMemo(() => buildPeriods(finance, language), [finance, language]);
  const [containerWidth, setContainerWidth] = useState(0);
  const [selected, setSelected] = useState<InvoicePeriod | null>(null);
  const gap = 12;
  const cardWidth = containerWidth > 0 ? Math.max(120, (containerWidth - gap) / 2) : Math.max(120, (width - 2 * 16 - gap) / 2);
  const current = new Date();
  const currentKey = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`;

  return <View onLayout={event => setContainerWidth(event.nativeEvent.layout.width)}>
    <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>{t(language, 'Mensualités')}</Text><Text style={styles.sectionCount}>{periods.length}</Text></View>
    {periods.length ? <View style={styles.grid}>
      {periods.map(period => {
        const currentMonth = period.key === currentKey;
        const status = periodStatus(period);
        const statusColor = palette.statuses[status];
        const services = serviceLines(period.invoices);
        const total = financialTotals(period.invoices).billed;
        return <TouchableOpacity key={period.key} accessibilityRole="button" accessibilityLabel={`${period.label}. ${statusLabel(status, language)}. ${money(total)}`} onPress={() => setSelected(period)} activeOpacity={0.86} style={[styles.monthCard, { width: cardWidth }, currentMonth && styles.currentCard]}>
          <View style={styles.cardHeader}><Text numberOfLines={2} style={styles.monthTitle}>{period.label}</Text>{currentMonth ? <View style={styles.currentDot} /> : null}</View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor.background }]}><CampusIcon name={statusIcon(status)} size={13} color={statusColor.foreground} /><Text numberOfLines={1} style={[styles.statusText, { color: statusColor.foreground }]}>{statusLabel(status, language)}</Text></View>
          {services.length ? <View style={styles.serviceList}>{services.map(service => {
            const tone = palette.services[service.kind];
            return <View key={service.key} style={styles.serviceRow}><View style={[styles.serviceIcon, { backgroundColor: tone.background }]}><CampusIcon name={serviceIcons[service.kind]} size={14} color={tone.foreground} /></View><Text numberOfLines={1} style={styles.serviceLabel}>{service.label}</Text><Text numberOfLines={1} style={styles.serviceAmount}>{money(service.amountCents)}</Text></View>;
          })}</View> : period.invoices.length ? <Text style={styles.noService}>{t(language, 'Aucune prestation détaillée')}</Text> : <Text style={styles.noService}>{t(language, 'Aucune facture')}</Text>}
          <View style={styles.cardFooter}><Text style={styles.totalLabel}>{t(language, period.key === 'annual' ? 'Total annuel' : /^\d{4}-\d{2}$/.test(period.key) ? 'Total du mois' : 'Total de la période')}</Text><Text style={styles.totalAmount}>{money(total)}</Text></View>
        </TouchableOpacity>;
      })}
    </View> : <Text style={styles.noPeriods}>{t(language, 'Aucune facture pour cette année scolaire.')}</Text>}

    <Modal visible={Boolean(selected)} animationType="slide" transparent statusBarTranslucent onRequestClose={() => setSelected(null)}>
      <View style={styles.modalRoot}>
        <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} style={[StyleSheet.absoluteFill, styles.backdrop]} onPress={() => setSelected(null)} />
        {selected ? <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}><View style={styles.sheetHeadingCopy}><Text style={styles.sheetTitle}>{selected.label}</Text><Text style={styles.sheetSubtitle}>{t(language, 'Détail des factures et prestations')}</Text></View><TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} onPress={() => setSelected(null)} style={styles.closeButton}><CampusIcon name="close" size={20} color={palette.muted} /></TouchableOpacity></View>
          <View style={styles.summaryRow}>{(['billed', 'paid', 'balance'] as const).map((key, index) => {
            const totals = financialTotals(selected.invoices);
            const label = ({ billed: 'Facturé', paid: 'Déjà réglé', balance: 'Solde restant' } as const)[key];
            return <View key={key} style={[styles.summaryCell, index < 2 && styles.summaryDivider]}><Text numberOfLines={2} style={styles.summaryLabel}>{t(language, label)}</Text><Text numberOfLines={1} style={styles.summaryValue}>{money(totals[key])}</Text></View>;
          })}</View>
          <ScrollView style={styles.sheetScroll} contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
            {selected.invoices.length ? selected.invoices.map((invoice, index) => {
              const status = invoiceStatus(invoice);
              const tone = palette.statuses[status];
              return <View key={`${invoice.id}-${index}`} style={styles.invoiceCard}>
                <View style={styles.invoiceHeader}><View style={styles.invoiceTitleWrap}><CampusIcon name="receipt" size={17} color={palette.accent} /><Text style={styles.invoiceNumber}>{invoice.number}</Text></View><View style={[styles.statusBadge, styles.sheetStatusBadge, { backgroundColor: tone.background }]}><CampusIcon name={statusIcon(status)} size={12} color={tone.foreground} /><Text style={[styles.statusText, { color: tone.foreground }]}>{statusLabel(status, language)}</Text></View></View>
                <View style={styles.invoiceDates}>{invoice.issued_on ? <Text style={styles.invoiceDate}>{t(language, 'Émise le')} {invoice.issued_on}</Text> : null}{invoice.due_on ? <Text style={styles.invoiceDate}>{t(language, 'Échéance')} {invoice.due_on}</Text> : null}{invoice.periods.length > 1 ? <Text style={styles.invoiceDate}>{t(language, 'Périodes')} {invoice.periods.map(key => periodName(key, language)).join(' · ')}</Text> : null}</View>
                <View style={styles.detailLines}>
                  {(invoice.items ?? []).filter(item => item.label?.trim() && Number(item.total_cents) > 0).map((item, itemIndex) => {
                    const kind = kindForService(item.label);
                    const serviceTone = palette.services[kind];
                    return <View key={`${item.label}-${itemIndex}`} style={styles.detailLine}><View style={[styles.serviceIcon, { backgroundColor: serviceTone.background }]}><CampusIcon name={serviceIcons[kind]} size={14} color={serviceTone.foreground} /></View><Text style={styles.detailLabel}>{item.label}{item.quantity > 1 ? ` × ${item.quantity}` : ''}</Text><Text style={styles.detailAmount}>{money(item.total_cents)}</Text></View>;
                  })}
                  {!invoice.items?.some(item => item.label?.trim() && Number(item.total_cents) > 0) ? <Text style={styles.noService}>{t(language, 'Aucune prestation détaillée')}</Text> : null}
                </View>
                <View style={styles.invoiceTotalRow}><Text style={styles.invoiceTotalLabel}>{t(language, 'Total facture')}</Text><Text style={styles.invoiceTotalValue}>{money(invoice.total_cents)}</Text></View>
                {invoice.discount_cents > 0 ? <View style={styles.invoiceMetaRow}><Text style={styles.invoiceMetaLabel}>{t(language, 'Remises')}</Text><Text style={styles.invoiceMetaValue}>−{money(invoice.discount_cents)}</Text></View> : null}
                <View style={styles.invoiceMetaRow}><Text style={styles.invoiceMetaLabel}>{t(language, 'Paiements reçus')}</Text><Text style={styles.invoiceMetaValue}>{money(invoice.paid_cents)}</Text></View>
                <View style={[styles.invoiceMetaRow, styles.balanceRow]}><Text style={styles.invoiceBalanceLabel}>{t(language, 'Solde restant')}</Text><Text style={styles.invoiceBalanceValue}>{money(invoice.balance_cents)}</Text></View>
              </View>;
            }) : <View style={styles.emptySheet}><View style={styles.emptyIcon}><CampusIcon name="receipt" size={24} color={palette.accent} /></View><Text style={styles.emptyTitle}>{t(language, 'Aucune facture pour cette période.')}</Text><Text style={styles.emptyDescription}>{t(language, 'Les prestations apparaîtront ici lorsqu’une facture sera disponible.')}</Text></View>}
            {selected.invoices.some(invoice => invoice.status === 'issued' && invoice.paid_cents > 0) ? <Text style={styles.paymentHint}>{t(language, 'Les règlements détaillés figurent dans l’historique des paiements.')}</Text> : null}
          </ScrollView>
        </View> : null}
      </View>
    </Modal>
  </View>;
}

function createStyles(palette: ReturnType<typeof getStudentFinancePalette>) {
  return StyleSheet.create({
    sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, marginBottom: 12 }, sectionTitle: { flex: 1, color: palette.text, fontSize: 18, fontWeight: '800', letterSpacing: -0.2 }, sectionCount: { color: palette.muted, fontSize: 12, fontWeight: '700' },
    grid: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch', gap: 12 }, monthCard: { padding: 12, borderRadius: 18, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surface, minHeight: 166, overflow: 'hidden', shadowColor: palette.shadow, shadowOpacity: 0.045, shadowRadius: 9, shadowOffset: { width: 0, height: 3 }, elevation: 1 }, currentCard: { borderColor: palette.currentBorder, borderWidth: 1.5, backgroundColor: palette.surfaceSoft },
    cardHeader: { minHeight: 36, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 5 }, monthTitle: { flex: 1, color: palette.text, fontSize: 14, lineHeight: 18, fontWeight: '800' }, currentDot: { width: 7, height: 7, marginTop: 4, borderRadius: 4, backgroundColor: palette.accent }, statusBadge: { alignSelf: 'flex-start', minHeight: 23, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, borderRadius: 9, marginTop: 5 }, statusText: { fontSize: 10, lineHeight: 13, fontWeight: '700' },
    serviceList: { gap: 7, marginTop: 10, marginBottom: 8 }, serviceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 0 }, serviceIcon: { width: 23, height: 23, flexShrink: 0, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }, serviceLabel: { flex: 1, minWidth: 0, color: palette.muted, fontSize: 11, lineHeight: 15, fontWeight: '500' }, serviceAmount: { maxWidth: '46%', color: palette.text, fontSize: 11, lineHeight: 15, fontWeight: '700', textAlign: 'right' }, noService: { color: palette.muted, fontSize: 11, lineHeight: 15, marginTop: 10 }, cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border, paddingTop: 8, marginTop: 'auto' }, totalLabel: { flex: 1, color: palette.muted, fontSize: 10, fontWeight: '600' }, totalAmount: { flexShrink: 0, color: palette.text, fontSize: 12, fontWeight: '800', textAlign: 'right' }, noPeriods: { padding: 16, color: palette.muted, textAlign: 'center', backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, borderRadius: 16 },
    modalRoot: { flex: 1, justifyContent: 'flex-end' }, backdrop: { backgroundColor: palette.backdrop }, sheet: { maxHeight: '90%', minHeight: '48%', backgroundColor: palette.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingTop: 9, paddingHorizontal: 16, shadowColor: palette.shadow, shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: -5 }, elevation: 16 }, sheetHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', backgroundColor: palette.border, marginBottom: 13 }, sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 14 }, sheetHeadingCopy: { flex: 1, minWidth: 0 }, sheetTitle: { color: palette.text, fontSize: 20, lineHeight: 25, fontWeight: '800' }, sheetSubtitle: { color: palette.muted, fontSize: 12, lineHeight: 17, marginTop: 3 }, closeButton: { width: 38, height: 38, borderRadius: 13, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
    summaryRow: { flexDirection: 'row', borderRadius: 16, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surfaceSoft, marginBottom: 13, paddingVertical: 10 }, summaryCell: { flex: 1, minWidth: 0, paddingHorizontal: 8, gap: 4 }, summaryDivider: { borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: palette.border }, summaryLabel: { color: palette.muted, fontSize: 10, lineHeight: 13, fontWeight: '600' }, summaryValue: { color: palette.text, fontSize: 12, lineHeight: 16, fontWeight: '800' }, sheetScroll: { flexShrink: 1 }, sheetContent: { gap: 11, paddingBottom: 12 }, invoiceCard: { padding: 13, borderRadius: 17, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surface },
    invoiceHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, invoiceTitleWrap: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 7 }, invoiceNumber: { flexShrink: 1, color: palette.text, fontSize: 13, lineHeight: 18, fontWeight: '800' }, sheetStatusBadge: { marginTop: 0 }, invoiceDates: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 5 }, invoiceDate: { color: palette.muted, fontSize: 10, lineHeight: 14 }, detailLines: { gap: 7, marginTop: 12, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border }, detailLine: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 28 }, detailLabel: { flex: 1, minWidth: 0, color: palette.text, fontSize: 12, lineHeight: 17 }, detailAmount: { color: palette.text, fontSize: 12, lineHeight: 16, fontWeight: '700', textAlign: 'right' }, invoiceTotalRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginTop: 11, paddingTop: 10, borderTopWidth: 1, borderTopColor: palette.border }, invoiceTotalLabel: { color: palette.text, fontSize: 12, fontWeight: '700' }, invoiceTotalValue: { color: palette.text, fontSize: 13, fontWeight: '800' }, invoiceMetaRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginTop: 7 }, invoiceMetaLabel: { color: palette.muted, fontSize: 11 }, invoiceMetaValue: { color: palette.text, fontSize: 11, fontWeight: '600' }, balanceRow: { paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border }, invoiceBalanceLabel: { color: palette.text, fontSize: 12, fontWeight: '700' }, invoiceBalanceValue: { color: palette.accent, fontSize: 13, fontWeight: '800' }, paymentHint: { color: palette.muted, fontSize: 11, lineHeight: 16, paddingHorizontal: 3, paddingTop: 2 }, emptySheet: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20 }, emptyIcon: { width: 52, height: 52, borderRadius: 17, backgroundColor: palette.surfaceSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 10 }, emptyTitle: { color: palette.text, fontSize: 15, fontWeight: '700', textAlign: 'center' }, emptyDescription: { color: palette.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 5 },
  });
}
