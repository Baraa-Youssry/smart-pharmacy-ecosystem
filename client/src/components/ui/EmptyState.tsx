import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

interface Props {
  title: string;
  hint?: string;
  icon?: ReactNode;
}

/** Friendly empty state (no results, no reservations…). */
export function EmptyState({ title, hint, icon }: Props) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-4 rounded-card border border-dashed border-edge bg-surface">
      <span className="text-ink-muted mb-3" aria-hidden="true">
        {icon ?? <Inbox size={40} strokeWidth={1.5} />}
      </span>
      <p className="font-semibold text-ink">{title}</p>
      {hint && <p className="text-sm text-ink-muted mt-1">{hint}</p>}
    </div>
  );
}
