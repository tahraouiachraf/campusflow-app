import type { ApiSchool } from './shared/types/api';

export type Tab = 'home' | 'students' | 'school' | 'finance' | 'reports' | 'profile' | 'portal';
export type SchoolPage = 'home' | 'timetable' | 'attendance' | 'learning' | 'homework' | 'homeworkDetail' | 'transport' | 'messages';
export type LoginResult = { token: string; expires_at: string; user: { id: string; name: string; username: string; avatar_url?: string | null; schools: ApiSchool[] } };
export type UserProfile = { id: string; name: string; username: string; email?: string | null; avatar_url?: string | null };
export type Dashboard = { school: { id: string; name: string }; academic_year: { id: string; name: string }; students?: { active: number; classes: number }; finance?: { received_cents: number; spent_cents: number; net_cents: number } };
export type FinanceReport = { received_cents: number; spent_cents: number; net_cents: number; methods: { key: string; label: string; income_cents: number; expense_cents: number; net_cents: number }[]; receipts: { items: { number: string; paid_on: string; amount_cents: number; method: string; student: string }[] }; cancelled_receipts: { number: string; paid_on: string; amount_cents: number; reason: string; student: string }[] };
export type TimetableItem = { id: string; weekday: number; starts_at: string; ends_at: string; classroom: { name: string }; subject: string | null; room: string | null; teacher: string | null };
export type AttendanceItem = { date: string; slot: string; status: string; reason: string | null; justified: boolean };
export type GradeItem = { id: string; score: number | null; comment: string | null; item: { title: string; due_on: string; scale: number; subject: string | null; assessment_type: string | null } };
export type TransportItem = { enrollment_id: string; student: { name: string; reference: string }; classroom: string | null; monthly_tariff_cents: number | null; route: string | null; stop: string | null; frequency: string | null };
export type MessageItem = { id: string; subject: string; body: string; sent_at: string; read_at: string | null };
export type Pagination = { current_page: number; last_page: number; per_page: number; total: number };
export type StudentFinanceInvoice = {
  id?: string;
  number: string;
  status: string;
  issued_on?: string | null;
  due_on?: string | null;
  total_cents: number;
  paid_cents: number;
  discount_cents: number;
  balance_cents: number;
  periods: string[];
  items?: { label: string; quantity: number; unit_cents: number; total_cents: number }[];
};
export type StudentFinance = {
  academic_year?: { id: string; name: string; starts_on: string; ends_on: string };
  summary: { invoiced_cents: number; paid_cents: number; balance_cents: number };
  invoices: StudentFinanceInvoice[];
  payments: { items: { number: string; paid_on: string; amount_cents: number; method: string; reference?: string | null; cancelled_at?: string | null; cancellation_reason: string | null }[] };
};
