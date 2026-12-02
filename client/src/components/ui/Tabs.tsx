interface TabItem<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

/** Segmented tab control (Dashboard Stock/Reservations, Availability list/map). */
export function Tabs<T extends string>({ items, value, onChange, ariaLabel }: Props<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex rounded-xl border border-edge bg-surface-2 p-1"
    >
      {items.map((item) => (
        <button
          key={item.value}
          role="tab"
          aria-selected={item.value === value}
          onClick={() => onChange(item.value)}
          className={`min-h-[40px] px-4 rounded-lg text-sm font-semibold transition-colors ${
            item.value === value
              ? 'bg-primary text-white dark:text-slate-900 shadow-sm'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
