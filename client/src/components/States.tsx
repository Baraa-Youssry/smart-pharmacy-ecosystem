import { useTranslation } from 'react-i18next';

/** Small shared UI states so every page handles loading/empty/error the same way. */

export function Loading() {
  const { t } = useTranslation();
  return (
    <div className="py-16 text-center text-gray-500 dark:text-gray-400" role="status">
      <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-green-500 border-t-transparent mb-2" />
      <p>{t('common.loading')}</p>
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="py-10 text-center" role="alert">
      <p className="text-red-600 dark:text-red-400 mb-3">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-sm hover:bg-gray-200 dark:hover:bg-gray-700"
        >
          {t('common.retry')}
        </button>
      )}
    </div>
  );
}

export function EmptyBox({ message }: { message: string }) {
  return (
    <div className="py-16 text-center text-gray-500 dark:text-gray-400" role="status">
      <p>{message}</p>
    </div>
  );
}

/** Amber "Prescription required" pill for rx_required medicines. */
export function RxBadge() {
  const { t } = useTranslation();
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200">
      {t('availability.rxRequired')}
    </span>
  );
}
