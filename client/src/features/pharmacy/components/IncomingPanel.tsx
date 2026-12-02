import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Reservation } from '../../../mock/types';
import { getIncomingReservations, updateReservationStatus } from '../../../services/reservationService';
import { getMedicine } from '../../../services/medicineService';
import { useAuth } from '../../auth/AuthContext';
import { Loading, ErrorBox, EmptyBox } from '../../../components/States';

const statusColor: Record<string, string> = {
  pending: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-200',
  confirmed: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200',
  rejected: 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200',
  cancelled: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300',
};

/** Incoming reservations: pharmacy confirms or rejects (pending only). */
export function IncomingPanel() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [items, setItems] = useState<Reservation[]>([]);
  const [medNames, setMedNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    getIncomingReservations(user.id)
      .then(async (res) => {
        setItems(res);
        const map: Record<string, string> = {};
        await Promise.all(
          res.map(async (r) => {
            const m = await getMedicine(r.medicineId);
            if (m) map[r.medicineId] = i18n.language === 'ar' ? m.nameAr : m.nameEn;
          })
        );
        setMedNames(map);
      })
      .catch((e: unknown) => setError(e instanceof Error ? t(e.message) : t('errors.generic')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, t, i18n.language]);

  const setStatus = async (id: string, next: 'confirmed' | 'rejected') => {
    if (!user) return;
    try {
      await updateReservationStatus(user.id, id, next);
      load();
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t('errors.generic'));
    }
  };

  if (loading) return <Loading />;
  if (error && items.length === 0) return <ErrorBox message={error} onRetry={load} />;

  return (
    <section>
      <h2 className="text-lg font-semibold mb-3">{t('reservations.incoming')}</h2>
      {error && <p className="text-sm text-red-600 dark:text-red-400 mb-2" role="alert">{error}</p>}
      {items.length === 0 ? (
        <EmptyBox message={t('reservations.noIncoming')} />
      ) : (
        <ul className="space-y-3">
          {items.map((r) => (
            <li
              key={r.id}
              className="rounded-xl bg-white dark:bg-gray-800 p-4 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="font-medium">{medNames[r.medicineId] ?? `#${r.medicineId}`}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t('reservations.patient')}: #{r.patientId} ·{' '}
                  {t('reservations.quantity')}: {r.quantity} ·{' '}
                  {t('reservations.total')}: {(r.unitPrice * r.quantity).toFixed(2)} {t('common.currency')}
                </p>
                <p className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColor[r.status]}`}>
                  {t(`reservations.${r.status}`)}
                </span>
                {r.status === 'pending' && (
                  <>
                    <button
                      onClick={() => setStatus(r.id, 'confirmed')}
                      className="px-3 py-1.5 rounded-lg text-sm bg-green-600 text-white hover:bg-green-700"
                    >
                      {t('reservations.confirm')}
                    </button>
                    <button
                      onClick={() => setStatus(r.id, 'rejected')}
                      className="px-3 py-1.5 rounded-lg text-sm bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50"
                    >
                      {t('reservations.reject')}
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
