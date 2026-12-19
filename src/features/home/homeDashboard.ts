import type { ApiStudent } from '@/api';
import type { AttendanceItem, StudentFinance, TimetableItem } from '@/types';

export function getFirstName(name?: string | null) {
  return name?.trim().split(/\s+/)[0] ?? '';
}

export function getUnreadBadge(count: number) {
  if (!Number.isFinite(count) || count <= 0) return null;
  return count > 99 ? '99+' : String(count);
}

export function summarizeAttendance(items: readonly AttendanceItem[]) {
  const summary = { present: 0, absent: 0, late: 0, justified: 0, unjustified: 0, recognized: 0 };
  for (const item of items) {
    const status = item.status.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (status.includes('present') || status.includes('presence')) {
      summary.present += 1;
      summary.recognized += 1;
    } else if (status.includes('absent')) {
      summary.absent += 1;
      summary.recognized += 1;
      if (item.justified) summary.justified += 1;
      else summary.unjustified += 1;
    } else if (status.includes('retard') || status.includes('late')) {
      summary.late += 1;
      summary.recognized += 1;
    }
  }
  return summary;
}

export function formatSchoolTime(value: string, language: 'fr' | 'en' | 'ar') {
  const match = /^(\d{1,2}):(\d{2})/.exec(value);
  if (!match) return value;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return value;
  const time = new Date(2024, 0, 1, hours, minutes);
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-US' : 'fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(time);
}

function normalizeClassroom(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase().replace(/[^a-z0-9]/g, '');
}

/** The API contains recurring weekdays, not dated lessons; sort by weekday and start time. */
export function getTimetablePreview(items: readonly TimetableItem[], student: ApiStudent | null, limit = 3) {
  const classroom = student?.classroom ? normalizeClassroom(student.classroom) : '';
  if (!classroom) return [];
  return items
    .filter(item => normalizeClassroom(item.classroom.name) === classroom)
    .slice()
    .sort((a, b) => a.weekday - b.weekday || a.starts_at.localeCompare(b.starts_at))
    .slice(0, limit);
}

export function nearestOutstandingDueDate(finance: StudentFinance | null) {
  if (!finance) return null;
  const dates = finance.invoices
    .filter(invoice => invoice.balance_cents > 0 && !['cancelled', 'canceled', 'void'].includes(invoice.status.toLowerCase()) && Boolean(invoice.due_on))
    .map(invoice => invoice.due_on as string)
    .filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value))
    .sort();
  return dates[0] ?? null;
}


