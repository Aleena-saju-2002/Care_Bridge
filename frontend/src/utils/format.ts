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