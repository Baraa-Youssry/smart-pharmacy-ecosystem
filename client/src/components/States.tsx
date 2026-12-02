import { useTranslation } from 'react-i18next';
import { Skeleton } from './ui/Skeleton';
import { EmptyState } from './ui/EmptyState';
import { Badge } from './ui/Badge';
import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';

/** Thin wrappers so pages share one loading/empty/error/Rx visual language. */

export function Loading() {
  const { t } = useTranslation();
  return (
    <div role="status" aria-label={t('common.loading')}>
      <p className="text-sm text-ink-muted mb-3">{t('common.loading')}</p>
      <Skeleton count={3} />
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useTranslation();
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 py-10 text-center rounded-card border border-danger/30 bg-danger/5 px-4"
    >
      <AlertTriangle size={28} className="text-danger" aria-hidden="true" />
      <p className="text-danger font-medium">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="min-h-[44px] px-4 rounded-xl bg-surface border border-edge text-sm font-semibold hover:border-primary"
        >
          {t('common.retry')}
        </button>
      )}
    </div>
  );
}

export function EmptyBox({ message }: { message: string }) {
  return <EmptyState title={message} />;
}

/** Amber "Prescription required" pill for rx_required medicines. */
export function RxBadge() {
  const { t } = useTranslation();
  return (
    <Badge tone="warning">
      <span aria-hidden="true">℞</span>
      {t('availability.rxRequired')}
    </Badge>
  );
}

export function LoadingBlock({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
