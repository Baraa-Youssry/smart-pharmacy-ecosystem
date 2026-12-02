interface TabItem<T extends string> {
  value: T;
  label: string;
  /** Optional count pill (reference: Reservations tab badge). */
  count?: number;
}

interface Props<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

/** Underline tab bar (reference dashboard Stock | Reservations). */
export function Tabs<T extends string>({ items, value, onChange, ariaLabel }: Props<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex items-center gap-1 border-b border-edge overflow-x-auto"
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={`px-4 py-3 min-h-[44px] text-sm font-semibold whitespace-nowrap border-b-2 -mb-px transition-colors ${
              active
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            {item.label}
            {typeof item.count === 'number' && item.count >= 0 && (
              <span
                className={`ms-2 inline-flex items-center justify-center min-w-[1.4rem] h-6 px-1.5 rounded-full text-xs font-semibold ${
                  active ? 'bg-primary-soft text-primary' : 'bg-surface-2 text-ink-muted'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
