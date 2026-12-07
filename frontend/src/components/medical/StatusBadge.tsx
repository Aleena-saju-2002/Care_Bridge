// A coloured status pill. `badge` is one of the cb-badge--* classes.
export default function StatusBadge({ label, badge }: { label: string; badge: string }) {
  return <span className={`cb-badge ${badge}`}>{label}</span>;
}