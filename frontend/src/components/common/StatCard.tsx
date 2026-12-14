interface StatCardProps {
  icon: string;
  label: string;
  value?: number; // undefined while loading -> "—"
  classPrefix: string; // "admin" -> admin-stat, admin-stat-icon
  tone?: 'blue' | 'green' | 'red' | 'amber'; // icon colour (admin pages)
}

// One number box (Total users, Pending, Approved...)
export default function StatCard({ icon, label, value, classPrefix, tone }: StatCardProps) {
  const iconClass = `${classPrefix}-stat-icon${tone ? ` ${classPrefix}-stat-icon--${tone}` : ''}`;
  return (
    <div className={`${classPrefix}-stat`}>
      <span className={iconClass} aria-hidden="true">{icon}</span>
      <div>
        <p>{label}</p>
        <strong>{value ?? '—'}</strong>
      </div>
    </div>
  );
}