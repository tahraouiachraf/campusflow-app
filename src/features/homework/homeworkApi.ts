import { apiRequest } from '@/services/http/apiClient';
import type { HomeworkDetail, HomeworkFilters, HomeworkPage, HomeworkProgressPayload, HomeworkSummary } from './homework.types';

const pathId = (value: string) => encodeURIComponent(value);

export function fetchHomework(serverUrl: string, schoolId: string, enrollmentId: string, yearId: string, token: string, options: { page?: number; perPage?: number; filters?: HomeworkFilters; signal?: AbortSignal } = {}) {
  const params = new URLSearchParams({ year: yearId, page: String(options.page ?? 1), per_page: String(options.perPage ?? 20) });
  if (options.filters?.status) params.set('status', options.filters.status);
  if (options.filters?.subject_id) params.set('subject_id', options.filters.subject_id);
  return apiRequest<HomeworkPage>(serverUrl, `/schools/${pathId(schoolId)}/students/${pathId(enrollmentId)}/homework?${params.toString()}`, token, { signal: options.signal });
}

export function fetchHomeworkSummary(serverUrl: string, schoolId: string, enrollmentId: string, yearId: string, token: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ year: yearId });
  return apiRequest<HomeworkSummary>(serverUrl, `/schools/${pathId(schoolId)}/students/${pathId(enrollmentId)}/homework/summary?${params.toString()}`, token, { signal });
}

export function fetchHomeworkDetail(serverUrl: string, schoolId: string, enrollmentId: string, yearId: string, homeworkId: string, token: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ year: yearId });
  return apiRequest<HomeworkDetail>(serverUrl, `/schools/${pathId(schoolId)}/students/${pathId(enrollmentId)}/homework/${pathId(homeworkId)}?${params.toString()}`, token, { signal });
}

export function updateHomeworkProgress(serverUrl: string, schoolId: string, enrollmentId: string, yearId: string, homeworkId: string, token: string, payload: HomeworkProgressPayload, signal?: AbortSignal) {
  const params = new URLSearchParams({ year: yearId });
  return apiRequest<HomeworkDetail>(serverUrl, `/schools/${pathId(schoolId)}/students/${pathId(enrollmentId)}/homework/${pathId(homeworkId)}/progress?${params.toString()}`, token, {
    method: 'PUT', body: JSON.stringify(payload), signal,
  });
}
