import type { LucideIcon } from 'lucide-react';
import { Card } from './Card';

interface Props {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  /** Colored icon tile tone (reference: green / amber / teal). */
  tone?: 'success' | 'warning' | 'primary';
}

const tones = {
  success: 'bg-success-bg text-success-text',
  warning: 'bg-notice-bg text-notice-text',
  primary: 'bg-primary-soft text-primary',
};

/** KPI card: label + large number left, colored icon tile right (reference). */
export function StatCard({ icon: Icon, label, value, hint, tone = 'primary' }: Props) {
  return (
    <Card className="p-5 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-ink-muted">{label}</p>
        <p className="text-3xl sm:text-4xl font-semibold text-ink leading-tight tabular-nums">
          {value}
        </p>
        {hint && <p className="text-xs text-ink-muted mt-1 truncate">{hint}</p>}
      </div>
      <span
        className={`w-12 h-12 rounded-md flex items-center justify-center shrink-0 ${tones[tone]}`}
        aria-hidden="true"
      >
        <Icon size={24} />
      </span>
    </Card>
  );
}
