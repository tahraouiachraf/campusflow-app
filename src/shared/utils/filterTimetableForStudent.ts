import type { ApiStudent } from '@/api';
import type { TimetableItem } from '@/types';

function normalizeClassroom(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase().replace(/[^a-z0-9]/g, '');
}

/** The timetable endpoint returns school-wide classes; show only the selected student's classroom. */
export function filterTimetableForStudent(items: TimetableItem[], student: ApiStudent | null) {
  const selectedClassroom = student?.classroom ? normalizeClassroom(student.classroom) : '';
  if (!selectedClassroom) return [];
  return items.filter(item => normalizeClassroom(item.classroom.name) === selectedClassroom);
}
