import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Reservation } from '../../../mock/types';
import { getMyReservations, updateReservationStatus } from '../../../services/reservationService';
import { getMedicine } from '../../../services/medicineService';
import { getPharmacyNames } from '../../../services/pharmacyService';
import { useAuth } from '../../auth/AuthContext';
import { Loading, ErrorBox, EmptyBox } from '../../../components/States';

const statusColor: Record<string, string> = {
  pending: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-200',
  confirmed: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200',
  rejected: 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200',
  cancelled: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300',
};

/** Patient page: list my reservations and cancel pending ones. */
export function MyReservationsPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [items, setItems] = useState<Reservation[]>([]);
  const [names, setNames] = useState<Record<string, { med: string; ph: string }>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    Promise.all([getMyReservations(user.id), getPharmacyNames()])
      .then(async ([res, phNames]) => {
        setItems(res);
        // Resolve display names for medicine + pharmacy.
        const map: Record<string, { med: string; ph: string }> = {};
        await Promise.all(
          res.map(async (r) => {
            const m = await getMedicine(r.medicineId);
            const lang = i18n.language === 'ar' ? 'nameAr' : 'nameEn';
            map[r.id] = {
              med: m ? m[lang] : `#${r.medicineId}`,
              ph: phNames[r.pharmacyId] ?? `#${r.pharmacyId}`,
            };
          })
        );
        setNames(map);
      })
      .catch(() => setError(t('errors.generic')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, t, i18n.language]);

  const onCancel = async (id: string) => {
    if (!user) return;
    try {
      await updateReservationStatus(user.id, id, 'cancelled');
      load();
    } catch {
      setError(t('errors.generic'));
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (items.length === 0) return <EmptyBox message={t('reservations.noReservations')} />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{t('reservations.title')}</h1>
      <ul className="space-y-3">
        {items.map((r) => (
          <li
            key={r.id}
            className="rounded-xl bg-white dark:bg-gray-800 p-4 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <p className="font-medium">
                {names[r.id]?.med} · {names[r.id]?.ph}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t('reservations.quantity')}: {r.quantity} ·{' '}
                {t('reservations.unitPrice')}: {r.unitPrice} {t('common.currency')} ·{' '}
                {t('reservations.total')}: {(r.unitPrice * r.quantity).toFixed(2)} {t('common.currency')}
              </p>
              <p className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColor[r.status]}`}>
                {t(`reservations.${r.status}`)}
              </span>
              {r.status === 'pending' && (
                <button
                  onClick={() => onCancel(r.id)}
                  className="px-3 py-1.5 rounded-lg text-sm bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50"
                >
                  {t('reservations.cancel')}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
