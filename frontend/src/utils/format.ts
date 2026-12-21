// Formatting helpers used on many pages (one place, same look everywhere)

// "12 Mar 2026". Empty or wrong value -> "—"
export const formatDate = (value?: string | Date | null): string => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

// 150000 -> "₹1,50,000"
export const formatRupees = (value: number): string =>
  `₹${(Number.isFinite(value) ? value : 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

// "Asha Kumar" -> "AK"
export const initials = (name?: string): string =>
  (name ?? '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('') || '?';

    // "12 days left", "1 day left", "Ended", or "No deadline"
export const deadlineLabel = (value?: string | null): string => {
  if (!value) return 'No deadline';
  const end = new Date(value).getTime() + 24 * 60 * 60 * 1000; // the deadline day itself is still open
  const days = Math.ceil((end - Date.now()) / (24 * 60 * 60 * 1000));
  if (Number.isNaN(days)) return 'No deadline';
  return days <= 0 ? 'Ended' : `${days} day${days === 1 ? '' : 's'} left`;
};