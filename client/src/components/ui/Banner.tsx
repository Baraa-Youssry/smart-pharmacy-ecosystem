import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Optional inline action (e.g. Reset demo data). */
  action?: ReactNode;
}

/** Amber "Demo data" strip shown above the app shell. */
export function Banner({ children, action }: Props) {
  return (
    <div
      role="note"
      className="bg-notice-bg text-notice-text text-center text-xs sm:text-sm py-2 px-3"
    >
      {children}
      {action}
    </div>
  );
}
