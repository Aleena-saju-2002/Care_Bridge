export interface TabItem<T extends string> {
  value: T;
  label: string;
}

interface TabsProps<T extends string> {
  tabs: readonly TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  classPrefix: string; // "admin" -> admin-tabs, admin-tab, admin-tab--active
}

// Status filter tabs (All / Pending / Approved / Rejected)
export default function Tabs<T extends string>({ tabs, value, onChange, classPrefix }: TabsProps<T>) {
  return (
    <div className={`${classPrefix}-tabs`} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          className={`${classPrefix}-tab ${value === tab.value ? `${classPrefix}-tab--active` : ''}`}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}