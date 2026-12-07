import { apiRequest } from '@/services/http/apiClient';
import type { ApiStudent } from '@/shared/types/api';
import type { AttendanceItem, GradeItem, MessageItem, Pagination, StudentFinance, TimetableItem, TransportItem } from '@/types';

type MessagePage = { items: MessageItem[]; pagination: Pagination; unread_count: number };
type StudentPage = { items: ApiStudent[]; pagination: Pagination };

export function fetchTimetable(serverUrl: string, schoolId: string, yearId: string, token: string) {
  return apiRequest<{ items: TimetableItem[] }>(serverUrl, `/schools/${schoolId}/timetable?year=${encodeURIComponent(yearId)}`, token);
}

export function fetchSchoolMessages(serverUrl: string, schoolId: string, token: string, page = 1, unreadOnly = false) {
  const query = unreadOnly ? `?unread=1&page=${page}` : `?page=${page}`;
  return apiRequest<MessagePage>(serverUrl, `/schools/${schoolId}/messages${query}`, token);
}

export function fetchTransportStudents(serverUrl: string, schoolId: string, yearId: string, month: string, token: string) {
  const query = `?year=${encodeURIComponent(yearId)}&month=${encodeURIComponent(month)}`;
  return apiRequest<{ items: TransportItem[] }>(serverUrl, `/schools/${schoolId}/transport/students${query}`, token);
}

export function fetchStudents(serverUrl: string, schoolId: string, yearId: string, page: number, query: string, token: string) {
  const params = new URLSearchParams({ year: yearId, page: String(page) });
  if (query.trim()) params.set('q', query.trim());
  return apiRequest<StudentPage>(serverUrl, `/schools/${schoolId}/students?${params.toString()}`, token);
}

export function fetchUnreadMessages(serverUrl: string, schoolId: string, token: string) {
  return apiRequest<{ unread_count: number; items: MessageItem[] }>(serverUrl, `/schools/${schoolId}/messages?unread=1&page=1`, token);
}

export function fetchStudentFinance(serverUrl: string, schoolId: string, enrollmentId: string, yearId: string, token: string) {
  const query = `?year=${encodeURIComponent(yearId)}`;
  return apiRequest<StudentFinance>(serverUrl, `/schools/${schoolId}/students/${enrollmentId}/finance${query}`, token);
}

export function fetchStudentAttendance(serverUrl: string, schoolId: string, enrollmentId: string, yearId: string, from: string, to: string, token: string) {
  const query = `?year=${encodeURIComponent(yearId)}&from=${from}&to=${to}`;
  return apiRequest<{ items: AttendanceItem[] }>(serverUrl, `/schools/${schoolId}/students/${enrollmentId}/attendance${query}`, token);
}

export function fetchStudentGrades(serverUrl: string, schoolId: string, enrollmentId: string, yearId: string, token: string) {
  const query = `?year=${encodeURIComponent(yearId)}`;
  return apiRequest<{ grades: GradeItem[] }>(serverUrl, `/schools/${schoolId}/students/${enrollmentId}/learning${query}`, token);
}
