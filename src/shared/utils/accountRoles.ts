const STUDENT_ROLE_KEYS = new Set(['student', 'eleve', 'learner']);

export function hasStudentRole(roles: readonly string[] | null | undefined): boolean {
  return (roles ?? []).some(role => {
    const normalized = role.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    return STUDENT_ROLE_KEYS.has(normalized);
  });
}
