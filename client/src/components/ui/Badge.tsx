import type { ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary' | 'rx';

interface Props {
  tone?: BadgeTone;
  children: ReactNode;
}

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-surface-2 text-ink-muted border-edge',
  success: 'bg-success-bg text-success-text border-success/30',
  warning: 'bg-notice-bg text-notice-text border-notice-text/30',
  danger: 'bg-danger-bg text-danger-text border-danger/30',
  primary: 'bg-primary text-white border-primary dark:text-slate-900',
  rx: 'bg-notice-bg text-notice-text border-rx/40',
};

/** Status pill (pending/confirmed/Rx/in-stock…). */
export function Badge({ tone = 'neutral', children }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
