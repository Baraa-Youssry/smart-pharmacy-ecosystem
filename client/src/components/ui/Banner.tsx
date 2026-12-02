import type { ReactNode } from 'react';
import { Info } from 'lucide-react';

interface Props {
  children: ReactNode;
  /** Optional inline action (e.g. Reset demo data). */
  action?: ReactNode;
}

/** Teal demo-data strip above the app shell (matches reference banner). */
export function Banner({ children, action }: Props) {
  return (
    <div
      role="note"
      className="bg-primary-soft text-primary border-b border-edge text-center text-xs sm:text-sm py-2 px-3"
    >
      <span className="inline-flex items-center justify-center gap-1.5 flex-wrap">
        <Info size={14} aria-hidden="true" />
        {children}
        {action}
      </span>
    </div>
  );
}
