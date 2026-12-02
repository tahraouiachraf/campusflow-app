import type { ApiSchool } from './api';
import type { FinanceReport, SchoolPage, Tab } from './types';
import { localDate } from './api';

export function errorMessage(error: unknown) { return error instanceof Error ? error.message : 'Une erreur est survenue.'; }

export function currentSchoolMonth(year: ApiSchool['current_year']) { if (!year) return ''; return clampDate(localDate(), year).slice(0, 7); }

export function monthDates(month: string, year: NonNullable<ApiSchool['current_year']>) { const from = `${month}-01`; const today = clampDate(localDate(), year); const monthEnd = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0); const end = `${monthEnd.getFullYear()}-${String(monthEnd.getMonth() + 1).padStart(2, '0')}-${String(monthEnd.getDate()).padStart(2, '0')}`; return { from: from < year.starts_on ? year.starts_on : from, to: today < end ? today : end > year.ends_on ? year.ends_on : end }; }

export function reportDates(range: 'week' | 'month' | 'year', year: NonNullable<ApiSchool['current_year']>) { const today = clampDate(localDate(), year); const now = new Date(`${today}T12:00:00`); let from = today; if (range === 'week') { const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7)); from = localDate(monday); } else if (range === 'month') from = `${today.slice(0, 7)}-01`; else from = year.starts_on; if (from < year.starts_on) from = year.starts_on; return { from, to: today }; }

export function clampDate(date: string, year: NonNullable<ApiSchool['current_year']>) { return date < year.starts_on ? year.starts_on : date > year.ends_on ? year.ends_on : date; }

export function barPercent(value: number, methods: FinanceReport['methods']) { const max = Math.max(1, ...methods.map(item => item.income_cents)); return Math.max(3, Math.round(value / max * 100)); }

export function initials(name: string) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map(value => value[0]).join('').toUpperCase() || 'M'; }

export function weekdayName(day: number) { return ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'][Math.max(1, Math.min(day, 7)) - 1]; }

export function tabTitle(tab: Tab, page: SchoolPage = 'home') {
  if (tab === 'school' && page !== 'home') return ({ timetable: 'Emploi du temps', attendance: 'Présences', learning: 'Notes publiées', transport: 'Transport par élève', messages: 'Messages reçus' } as Record<Exclude<SchoolPage, 'home'>, string>)[page];
  return ({ home: 'Accueil', students: 'Enfants', school: 'Suivi scolaire', finance: 'Finances', reports: 'Rapports financiers', profile: 'Mon profil', portal: 'Portail web' } as Record<Tab, string>)[tab];
}

export function tabLabel(tab: Tab) { return ({ home: 'Accueil', students: 'Enfants', school: 'Suivi', finance: 'Paiements', reports: 'Rapports', profile: 'Profil', portal: 'Portail' } as Record<Tab, string>)[tab]; }

export function tabGlyph(tab: Tab) { return ({ home: '⌂', students: '♙', school: '▦', finance: '▣', reports: '▥', profile: '♙', portal: '↗' } as Record<Tab, string>)[tab]; }
