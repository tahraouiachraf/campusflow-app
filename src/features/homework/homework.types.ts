export type HomeworkStatus = 'pending' | 'completed' | 'overdue';

/** Mirrors the v1 backend response. Dates are school-calendar dates (YYYY-MM-DD), not instants. */
export type HomeworkItem = {
  id: string;
  subject_id: string | null;
  title: string;
  instructions: string | null;
  subject: string | null;
  classroom: string | null;
  due_on: string | null;
  completed: boolean;
  comment: string | null;
  status: HomeworkStatus;
  can_update_progress: boolean;
};

export type HomeworkDetail = HomeworkItem;
export type HomeworkSummary = {
  total_count: number;
  pending_count: number;
  completed_count: number;
  overdue_count: number;
  upcoming_homework: HomeworkItem[];
};
export type HomeworkProgressPayload = { completed: boolean; comment: string | null };
export type HomeworkFilters = { status?: HomeworkStatus; subject_id?: string };
export type HomeworkPagination = { current_page: number; last_page: number; per_page: number; total: number };
export type HomeworkPage = { items: HomeworkItem[]; pagination: HomeworkPagination };
