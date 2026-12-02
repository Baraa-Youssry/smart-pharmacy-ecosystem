import type { ReactNode } from 'react';

interface Props {
  headers: string[];
  children: ReactNode;
  ariaLabel: string;
}

/** Responsive table wrapper: horizontal scroll on small screens. */
export function Table({ headers, children, ariaLabel }: Props) {
  return (
    <div className="overflow-x-auto rounded-card border border-edge bg-surface shadow-card">
      <table className="w-full text-sm text-ink" aria-label={ariaLabel}>
        <thead>
          <tr className="border-b border-edge text-start">
            {headers.map((h) => (
              <th
                key={h}
                scope="col"
                className="text-start px-4 py-3 font-semibold text-ink-muted whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** Row helper so pages don't repeat <tr> classes. */
export function TableRow({ children }: { children: ReactNode }) {
  return (
    <tr className="border-b border-edge last:border-0 hover:bg-surface-2/60">{children}</tr>
  );
}

export function TableCell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <td className={`px-4 py-3 ${className}`}>{children}</td>;
}
