import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline-danger';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  /** pill = rounded-full (reference primary CTAs); md = rounded-md (secondary). */
  shape?: 'pill' | 'md';
  children: ReactNode;
}

const variants: Record<Variant, string> = {
  primary:
    'bg-primary text-white hover:bg-primary-strong dark:text-slate-900 dark:hover:bg-primary-strong',
  secondary:
    'bg-surface text-ink border border-edge hover:bg-surface-2',
  ghost: 'text-ink-muted hover:text-ink hover:bg-surface-2',
  danger: 'bg-danger text-white hover:opacity-90',
  'outline-danger':
    'bg-surface text-danger border border-danger/40 hover:bg-danger-bg',
};

/** Primary action button. min-h ensures a 44px touch target. */
export function Button({
  variant = 'primary',
  shape,
  className = '',
  children,
  ...rest
}: Props) {
  // Default shapes match the reference: primary CTAs are pills, others are md.
  const radius =
    shape ?? (variant === 'primary' || variant === 'danger' ? 'pill' : 'md');
  const rounded = radius === 'pill' ? 'rounded-full' : 'rounded-md';
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 ${rounded} px-5 py-2.5 min-h-[44px] text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
