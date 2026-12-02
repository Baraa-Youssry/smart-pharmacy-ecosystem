interface Props {
  /** Number of skeleton lines/blocks. */
  count?: number;
  className?: string;
}

/** Loading placeholder with a gentle pulse. */
export function Skeleton({ count = 3, className = '' }: Props) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`h-20 rounded-card border border-edge bg-surface-2 animate-pulse ${className}`}
        />
      ))}
    </div>
  );
}
