import { apiRequest } from '@/services/http/apiClient';

export type Announcement = {
  id: string; title: string; body: string; excerpt: string; author: string;
  published_at: string | null; image_url: string | null; classrooms: { id: string; name: string }[];
};
export type AnnouncementPage = {
  items: Announcement[];
  pagination: { current_page: number; last_page: number; per_page: number; total: number };
  academic_year: { id: string; name: string };
};
export function fetchAnnouncements(serverUrl: string, schoolId: string, yearId: string, token: string, page = 1, signal?: AbortSignal) {
  const query = new URLSearchParams({ year: yearId, page: String(page) });
  return apiRequest<AnnouncementPage>(serverUrl, `/schools/${encodeURIComponent(schoolId)}/announcements?${query}`, token, { signal });
}
export function fetchAnnouncement(serverUrl: string, schoolId: string, yearId: string, id: string, token: string, signal?: AbortSignal) {
  return apiRequest<Announcement>(serverUrl, `/schools/${encodeURIComponent(schoolId)}/announcements/${encodeURIComponent(id)}?year=${encodeURIComponent(yearId)}`, token, { signal });
}
