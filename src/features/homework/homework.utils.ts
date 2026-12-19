import type { Language } from '@/i18n';
import type { HomeworkItem, HomeworkStatus } from './homework.types';

export const homeworkStatusLabel: Record<HomeworkStatus, string> = {
  pending: 'À faire', completed: 'Terminé', overdue: 'En retard',
};

export function mergeHomeworkItems(current: HomeworkItem[], incoming: HomeworkItem[]): HomeworkItem[] {
  const byId = new Map<string, HomeworkItem>();
  current.forEach(item => byId.set(item.id, item));
  incoming.forEach(item => byId.set(item.id, item));
  return [...byId.values()];
}

/** Format a YYYY-MM-DD school date locally; never parse it as a UTC instant. */
export function formatHomeworkDueDate(value: string | null, language: Language): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '—';
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '—';
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-MA' : language === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function homeworkStatusTone(status: HomeworkStatus): 'success' | 'warning' | 'danger' {
  return status === 'completed' ? 'success' : status === 'overdue' ? 'danger' : 'warning';
}

