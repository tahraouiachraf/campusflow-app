import { t } from '@/i18n';
import type { Language } from '@/i18n';

const EXISTING_TEACHER_PREFIX = /^(?:prof(?:esseur)?\.?|teacher)(?:\s+|$)/i;

/** Formats a pedagogical teacher name for display without changing API data. */
export function formatTeacherName(name: string | null | undefined, language: Language): string {
  let cleanName = name?.trim() ?? '';
  if (!cleanName) return '';

  while (EXISTING_TEACHER_PREFIX.test(cleanName)) {
    cleanName = cleanName.replace(EXISTING_TEACHER_PREFIX, '').trim();
  }

  return cleanName ? `${t(language, 'Préfixe enseignant')} ${cleanName}` : '';
}
