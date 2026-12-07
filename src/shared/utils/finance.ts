import type { FinanceReport } from '../../types';

export function barPercent(value: number, methods: FinanceReport['methods']) {
  const max = Math.max(1, ...methods.map(item => item.income_cents));
  return Math.max(3, Math.round(value / max * 100));
}
