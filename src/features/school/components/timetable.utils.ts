export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function parseLocalDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12) : null;
}

export function mondayOf(date: Date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

export function isoWeekday(date: Date) {
  return date.getDay() || 7;
}

export function timeMinutes(value: string) {
  const match = /^(\d{1,2}):(\d{2})/.exec(value);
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

export function intervalMinutes(endsAt: string, startsAt: string) {
  const end = timeMinutes(endsAt);
  const start = timeMinutes(startsAt);
  return Number.isFinite(start) && Number.isFinite(end) && start > end ? start - end : 0;
}

export function timeLabel(value: string) {
  return value.match(/^\d{1,2}:\d{2}/)?.[0] ?? value;
}

export function formatWeekRange(days: Date[], language: 'fr' | 'en') {
  if (days.length < 7) return '';
  const locale = language === 'en' ? 'en-US' : 'fr-FR';
  const first = days[0];
  const last = days[6];
  const firstMonth = new Intl.DateTimeFormat(locale, { month: 'short' }).format(first);
  const lastMonth = new Intl.DateTimeFormat(locale, { month: 'short' }).format(last);
  if (first.getFullYear() !== last.getFullYear()) return `${first.getDate()} ${firstMonth} ${first.getFullYear()} – ${last.getDate()} ${lastMonth} ${last.getFullYear()}`;
  if (first.getMonth() !== last.getMonth()) return `${first.getDate()} ${firstMonth} – ${last.getDate()} ${lastMonth} ${last.getFullYear()}`;
  return `${first.getDate()} – ${last.getDate()} ${lastMonth} ${last.getFullYear()}`;
}

export function formatSelectedDate(date: Date, language: 'fr' | 'en') {
  return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function shortWeekday(date: Date, language: 'fr' | 'en') {
  return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'fr-FR', { weekday: 'short' }).format(date).replace('.', '');
}

export function formatDuration(minutes: number, language: 'fr' | 'en') {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const hourLabel = language === 'en' ? 'h' : 'h';
  const minuteLabel = language === 'en' ? 'min' : 'min';
  if (!hours) return `${rest} ${minuteLabel}`;
  return rest ? `${hours} ${hourLabel} ${rest} ${minuteLabel}` : `${hours} ${hourLabel}`;
}
