export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function parseLocalDate(value: unknown): Date | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return null;
  const date = new Date(0);
  date.setHours(12, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}
export function mondayOf(date: Date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

export function isoWeekday(date: Date) {
  return date.getDay() || 7;
}

export function timeMinutes(value: unknown) {
  if (typeof value !== 'string') return Number.NaN;
  const match = /^(\d{1,2}):([0-5]\d)(?::[0-5]\d)?$/.exec(value.trim());
  if (!match) return NaN;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : NaN;
}
export function durationMinutes(startsAt: string, endsAt: string) {
  const start = timeMinutes(startsAt);
  const end = timeMinutes(endsAt);
  return Number.isFinite(start) && Number.isFinite(end) && end > start ? end - start : 0;
}

export function isValidTimeRange(startsAt: unknown, endsAt: unknown) {
  const start = timeMinutes(startsAt);
  const end = timeMinutes(endsAt);
  return Number.isFinite(start) && Number.isFinite(end) && end > start;
}

/** Sum durations only when every slot is valid and none overlap. */
export function safeTimetableDuration(items: readonly { starts_at: unknown; ends_at: unknown }[]): number | null {
  const ranges = items.map(item => ({ start: timeMinutes(item.starts_at), end: timeMinutes(item.ends_at) }));
  if (ranges.some(range => !Number.isFinite(range.start) || !Number.isFinite(range.end) || range.end <= range.start)) return null;
  ranges.sort((a, b) => a.start - b.start || a.end - b.end);
  let latestEnd = Number.NEGATIVE_INFINITY;
  for (let index = 1; index < ranges.length; index += 1) {
    latestEnd = Math.max(latestEnd, ranges[index - 1].end);
    if (ranges[index].start < latestEnd) return null;
  }
  return ranges.reduce((total, range) => total + range.end - range.start, 0);
}
export function sortTimetableItems<T extends { starts_at: string; ends_at: string }>(items: readonly T[]): T[] {
  return items.map((item, index) => ({ item, index, start: timeMinutes(item.starts_at), end: timeMinutes(item.ends_at) }))
    .sort((a, b) => {
      const aValid = Number.isFinite(a.start), bValid = Number.isFinite(b.start);
      if (aValid !== bValid) return aValid ? -1 : 1;
      if (aValid && a.start !== b.start) return a.start - b.start;
      const aEnd = Number.isFinite(a.end) ? a.end : Number.POSITIVE_INFINITY;
      const bEnd = Number.isFinite(b.end) ? b.end : Number.POSITIVE_INFINITY;
      return aEnd - bEnd || a.index - b.index;
    }).map(entry => entry.item);
}

export function sortWeeklyTimetableItems<T extends { weekday: number; starts_at: string; ends_at: string }>(items: readonly T[]): T[] {
  const days = new Map<number, T[]>();
  items.filter(item => Number.isInteger(item.weekday) && item.weekday >= 1 && item.weekday <= 7).forEach(item => days.set(item.weekday, [...(days.get(item.weekday) ?? []), item]));
  return [...days.keys()].sort((a, b) => a - b).flatMap(day => sortTimetableItems(days.get(day) ?? []));
}

export function sortAttendanceItems<T extends { date: string; slot?: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => `${b.date}-${b.slot ?? ''}`.localeCompare(`${a.date}-${a.slot ?? ''}`));
}
export function weekdayLabel(weekday: number, language: 'fr' | 'en' | 'ar', format: 'long' | 'short' = 'long') {
  const safeWeekday = Number.isInteger(weekday) && weekday >= 1 && weekday <= 7 ? weekday : 1;
  const date = new Date(Date.UTC(2024, 0, safeWeekday));
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-US' : 'fr-FR', { weekday: format, timeZone: 'UTC' }).format(date).replace('.', '');
}

export type AttendanceKind = 'present' | 'absence' | 'late' | 'unknown';
export type AttendanceFilter = 'all' | 'present' | 'absence' | 'late';

export function attendanceKind(status: unknown): AttendanceKind {
  if (typeof status !== 'string') return 'unknown';
  switch (status) {
    case 'present': return 'present';
    case 'absent': return 'absence';
    case 'late': return 'late';
    default: return 'unknown';
  }
}

export function summarizeAttendance(items: readonly { status: string; justified?: boolean | null }[]) {
  return items.reduce((summary, item) => {
    const kind = attendanceKind(item.status);
    if (kind === 'present') summary.present += 1;
    else if (kind === 'absence') {
      summary.absent += 1;
      if (item.justified === true) summary.justified += 1;
      else if (item.justified === false) summary.unexcused += 1;
      else summary.justificationUnknown += 1;
    } else if (kind === 'late') summary.late += 1;
    else summary.unknown += 1;
    return summary;
  }, { present: 0, absent: 0, justified: 0, unexcused: 0, late: 0, unknown: 0, justificationUnknown: 0 });
}
export function filterAttendance<T extends { status: string }>(items: readonly T[], filter: AttendanceFilter): T[] {
  return filter === 'all' ? [...items] : items.filter(item => attendanceKind(item.status) === filter);
}

export function intervalMinutes(endsAt: string, startsAt: string) {
  const end = timeMinutes(endsAt);
  const start = timeMinutes(startsAt);
  return Number.isFinite(start) && Number.isFinite(end) && start > end ? start - end : 0;
}

export function timeLabel(value: string) {
  const minutes = timeMinutes(value);
  if (!Number.isFinite(minutes)) return '—';
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function formatWeekRange(days: Date[], language: 'fr' | 'en' | 'ar') {
  if (days.length < 7) return '';
  const locale = language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-US' : 'fr-FR';
  const first = days[0];
  const last = days[6];
  const firstMonth = new Intl.DateTimeFormat(locale, { month: 'short' }).format(first);
  const lastMonth = new Intl.DateTimeFormat(locale, { month: 'short' }).format(last);
  if (first.getFullYear() !== last.getFullYear()) return `${first.getDate()} ${firstMonth} ${first.getFullYear()} – ${last.getDate()} ${lastMonth} ${last.getFullYear()}`;
  if (first.getMonth() !== last.getMonth()) return `${first.getDate()} ${firstMonth} – ${last.getDate()} ${lastMonth} ${last.getFullYear()}`;
  return `${first.getDate()} – ${last.getDate()} ${lastMonth} ${last.getFullYear()}`;
}

export function formatSelectedDate(date: Date, language: 'fr' | 'en' | 'ar') {
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-US' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function shortWeekday(date: Date, language: 'fr' | 'en' | 'ar') {
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-US' : 'fr-FR', { weekday: 'short' }).format(date).replace('.', '');
}

export function formatDuration(minutes: number, language: 'fr' | 'en' | 'ar') {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const hourLabel = language === 'en' ? 'h' : 'h';
  const minuteLabel = language === 'en' ? 'min' : 'min';
  if (!hours) return `${rest} ${minuteLabel}`;
  return rest ? `${hours} ${hourLabel} ${rest} ${minuteLabel}` : `${hours} ${hourLabel}`;
}


