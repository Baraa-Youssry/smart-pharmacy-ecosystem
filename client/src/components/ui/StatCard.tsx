import type { LucideIcon } from 'lucide-react';
import { Card } from './Card';

interface Props {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
}

/** Compact KPI card for the pharmacy dashboard. */
export function StatCard({ icon: Icon, label, value, hint }: Props) {
  return (
    <Card className="p-4 flex items-start gap-3">
      <span className="p-2 rounded-xl bg-primary-soft text-primary" aria-hidden="true">
        <Icon size={20} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink-muted uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-ink leading-tight">{value}</p>
        {hint && <p className="text-xs text-ink-muted mt-0.5 truncate">{hint}</p>}
      </div>
    </Card>
  );
}
