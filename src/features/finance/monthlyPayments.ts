import type { StudentFinance, StudentFinanceInvoice } from '@/types';

export type MonthlyPaymentStatus = 'paid' | 'partial' | 'unpaid' | 'upcoming' | 'noInvoice';
export type FinanceFilter = 'all' | 'paid' | 'due';
export type MonthlyPayment = {
  key: string;
  label: string;
  status: MonthlyPaymentStatus;
  totalCents: number;
  paidCents: number;
  balanceCents: number;
  invoices: StudentFinanceInvoice[];
};
export type NonMonthlyPaymentGroup = {
  key: string;
  label: string;
  totalCents: number;
  paidCents: number;
  balanceCents: number;
  invoices: StudentFinanceInvoice[];
};

const monthNames = {
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
} as const;

function schoolYearStart(yearName: string, fallbackYear: number) {
  const year = yearName.match(/\d{4}/)?.[0];
  return year ? Number(year) : fallbackYear;
}

function monthKey(year: number, month: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

function monthLabel(year: number, month: number, language: 'fr' | 'en') {
  const name = monthNames[language][month];
  return `${name[0].toLocaleUpperCase(language)}${name.slice(1)} ${year}`;
}

function totals(invoices: StudentFinanceInvoice[]) {
  return invoices.reduce((sum, invoice) => ({
    totalCents: sum.totalCents + (invoice.total_cents || 0),
    paidCents: sum.paidCents + (invoice.paid_cents || 0),
    balanceCents: sum.balanceCents + (invoice.balance_cents || 0),
  }), { totalCents: 0, paidCents: 0, balanceCents: 0 });
}

function statusForMonth(key: string, invoices: StudentFinanceInvoice[], now: Date): MonthlyPaymentStatus {
  if (!invoices.length) return key > monthKey(now.getFullYear(), now.getMonth()) ? 'upcoming' : 'noInvoice';
  const amount = totals(invoices);
  if (amount.totalCents <= 0) return 'noInvoice';
  if (amount.balanceCents <= 0) return 'paid';
  if (amount.paidCents > 0) return 'partial';

  const currentKey = monthKey(now.getFullYear(), now.getMonth());
  if (key > currentKey) return 'upcoming';
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const isDue = key < currentKey || invoices.some(invoice => Boolean(invoice.due_on && invoice.due_on <= today));
  if (!isDue) return 'upcoming';
  return 'unpaid';
}

export function buildMonthlyPayments(finance: StudentFinance, yearName: string, language: 'fr' | 'en', now = new Date()) {
  const startYear = schoolYearStart(yearName, now.getFullYear());
  const schoolYearMonthKeys = new Set(Array.from({ length: 10 }, (_, index) => {
    const date = new Date(startYear, 8 + index, 1);
    return monthKey(date.getFullYear(), date.getMonth());
  }));
  const monthInvoices = new Map<string, StudentFinanceInvoice[]>();
  const otherInvoices = new Map<string, StudentFinanceInvoice[]>();

  for (const invoice of finance.invoices) {
    if (invoice.status !== 'issued') continue;
    const periods = [...new Set(invoice.periods ?? [])];
    const monthlyPeriod = periods.length === 1 && /^\d{4}-\d{2}$/.test(periods[0]) ? periods[0] : null;
    if (monthlyPeriod && schoolYearMonthKeys.has(monthlyPeriod)) {
      monthInvoices.set(monthlyPeriod, [...(monthInvoices.get(monthlyPeriod) ?? []), invoice]);
    } else {
      const hasOnlyMonthlyPeriods = periods.length > 1 && periods.every(period => /^\d{4}-\d{2}$/.test(period));
      const groupKey = periods.includes('annual') ? 'annual' : monthlyPeriod ? 'outside' : hasOnlyMonthlyPeriods ? 'multiple' : 'unassigned';
      otherInvoices.set(groupKey, [...(otherInvoices.get(groupKey) ?? []), invoice]);
    }
  }

  const months = Array.from({ length: 10 }, (_, index) => {
    const date = new Date(startYear, 8 + index, 1);
    const key = monthKey(date.getFullYear(), date.getMonth());
    const invoices = monthInvoices.get(key) ?? [];
    return {
      key,
      label: monthLabel(date.getFullYear(), date.getMonth(), language),
      status: statusForMonth(key, invoices, now),
      ...totals(invoices),
      invoices,
    } satisfies MonthlyPayment;
  });

  const nonMonthly: NonMonthlyPaymentGroup[] = [...otherInvoices.entries()].map(([key, invoices]) => ({
    key,
    label: key === 'annual'
      ? (language === 'fr' ? 'Frais annuels' : 'Annual fees')
      : key === 'outside'
        ? (language === 'fr' ? 'Périodes hors année scolaire' : 'Outside the school year')
        : key === 'multiple'
          ? (language === 'fr' ? 'Périodes multiples' : 'Multiple periods')
          : (language === 'fr' ? 'Période non précisée' : 'Period not specified'),
    ...totals(invoices),
    invoices,
  }));

  return { months, nonMonthly };
}

export function filterMonthlyPayments(months: MonthlyPayment[], filter: FinanceFilter) {
  if (filter === 'paid') return months.filter(month => month.status === 'paid');
  if (filter === 'due') return months.filter(month => month.status === 'unpaid' || month.status === 'partial');
  return months;
}

export function getMonthlyFilterCounts(months: MonthlyPayment[]) {
  return {
    all: months.length,
    paid: months.filter(month => month.status === 'paid').length,
    due: months.filter(month => month.status === 'unpaid' || month.status === 'partial').length,
  };
}

