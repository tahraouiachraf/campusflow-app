export function money(cents?: number | null): string {
  const [whole, decimals] = ((cents ?? 0) / 100).toFixed(2).split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + ',' + decimals + ' MAD';
}
