export function formatBadgeCount(value: number) {
  const count = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  return count > 99 ? '99+' : String(count);
}
