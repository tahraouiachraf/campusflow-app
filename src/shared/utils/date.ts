import type { ApiSchool } from '../types/api';

export function localDate(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

export function clampDate(date: string, year: NonNullable<ApiSchool['current_year']>) {
  return date < year.starts_on ? year.starts_on : date > year.ends_on ? year.ends_on : date;
}

export function currentSchoolMonth(year: ApiSchool['current_year']) {
  return year ? clampDate(localDate(), year).slice(0, 7) : '';
}

export function monthDates(month: string, year: NonNullable<ApiSchool['current_year']>) {
  const from = month + '-01';
  const today = clampDate(localDate(), year);
  const monthEnd = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0);
  const end = monthEnd.getFullYear() + '-' + String(monthEnd.getMonth() + 1).padStart(2, '0') + '-' + String(monthEnd.getDate()).padStart(2, '0');
  return { from: from < year.starts_on ? year.starts_on : from, to: today < end ? today : end > year.ends_on ? year.ends_on : end };
}

export function reportDates(range: 'week' | 'month' | 'year', year: NonNullable<ApiSchool['current_year']>) {
  const today = clampDate(localDate(), year);
  const now = new Date(today + 'T12:00:00');
  let from = today;
  if (range === 'week') {
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    from = localDate(monday);
  } else if (range === 'month') {
    from = today.slice(0, 7) + '-01';
  } else {
    from = year.starts_on;
  }
  if (from < year.starts_on) from = year.starts_on;
  return { from, to: today };
}

export function weekdayName(day: number) {
  return ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'][Math.max(1, Math.min(day, 7)) - 1];
}
