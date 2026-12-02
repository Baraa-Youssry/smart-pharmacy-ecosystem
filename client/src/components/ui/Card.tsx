import type { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** Large rounded card: soft shadow + thin border (the app's core surface). */
export function Card({ children, className = '', ...rest }: Props) {
  return (
    <div
      className={`rounded-card border border-edge bg-surface shadow-card ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
