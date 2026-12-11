const STUDENT_ROLE_KEYS = new Set(['student', 'eleve', 'learner']);
const PARENT_ROLE_KEYS = new Set(['parent']);

export type MobileAccountProfile = 'parent' | 'student' | 'unsupported';

function normalizeRole(role: string): string {
  return role.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/[\s-]+/g, '_');
}

export function hasStudentRole(roles: readonly string[] | null | undefined): boolean {
  return (roles ?? []).some(role => STUDENT_ROLE_KEYS.has(normalizeRole(role)));
}

/** Resolve only roles explicitly supported by the family mobile app. Mixed or unknown profiles stay restricted. */
export function resolveMobileAccountProfile(roles: readonly string[] | null | undefined): MobileAccountProfile {
  const normalized = new Set((roles ?? []).map(normalizeRole).filter(Boolean));
  const isStudent = [...normalized].some(role => STUDENT_ROLE_KEYS.has(role));
  const isParent = [...normalized].some(role => PARENT_ROLE_KEYS.has(role));
  if (isStudent === isParent) return 'unsupported';
  if (normalized.size !== 1) return 'unsupported';
  return isStudent ? 'student' : 'parent';
}

/** Auto-select only an unambiguous single API-authorized enrollment. */
export function getInitialStudentSelection<T extends { enrollment_id: string }>(
  profile: MobileAccountProfile,
  students: readonly T[],
  total: number,
): T | null {
  if (profile === 'unsupported' || total <= 0 || students.length === 0) return null;
  return total === 1 && students.length === 1 ? students[0] : null;
}
