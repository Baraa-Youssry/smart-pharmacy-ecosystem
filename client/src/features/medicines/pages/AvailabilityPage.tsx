import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Medicine } from '../../../mock/types';
import { getMedicine, getAvailability, type AvailabilityRow } from '../../../services/medicineService';
import { createReservation } from '../../../services/reservationService';
import { useGeolocation } from '../../../hooks/useGeolocation';
import { useAuth } from '../../auth/AuthContext';
import { AvailabilityMap } from '../components/AvailabilityMap';
import { Loading, ErrorBox, EmptyBox, RxBadge } from '../../../components/States';

type SortKey = 'distance' | 'price';

export function AvailabilityPage() {
  const { t } = useTranslation();
  const { medicineId = '' } = useParams();
  const { user } = useAuth();
  const geo = useGeolocation();

  const [medicine, setMedicine] = useState<Medicine | null>(null);
  const [rows, setRows] = useState<AvailabilityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>('distance');
  const [view, setView] = useState<'list' | 'map'>('list');
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    if (!geo.ready) return;
    setLoading(true);
    setError(null);
    Promise.all([
      getMedicine(medicineId),
      getAvailability(medicineId, geo.lat, geo.lng),
    ])
      .then(([m, a]) => {
        setMedicine(m);
        setRows(a);
        if (!m) setError(t('errors.notFound'));
      })
      .catch(() => setError(t('errors.generic')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [medicineId, geo.ready, geo.lat, geo.lng, t]);

  const sorted = [...rows].sort((a, b) =>
    sort === 'distance' ? a.distanceKm - b.distanceKm : a.price - b.price
  );
  const inStock = sorted.filter((r) => r.quantity > 0);

  const onReserve = async (row: AvailabilityRow) => {
    if (!user || user.role !== 'patient') return;
    setMsg(null);
    try {
      await createReservation(user.id, row.pharmacy.id, medicineId, 1);
      setMsg(t('availability.reserveSuccess'));
      load(); // refresh quantities
    } catch (err) {
      setMsg(err instanceof Error ? t(err.message) : t('availability.reserveError'));
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!medicine) return <EmptyBox message={t('errors.notFound')} />;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            {medicine.nameEn} <span dir="rtl" className="text-lg font-normal text-gray-500">{medicine.nameAr}</span>
            {medicine.rxRequired && <RxBadge />}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{medicine.activeIngredient}</p>
        </div>
        <div className="flex gap-2 text-sm">
          <div className="flex rounded-lg overflow-hidden ring-1 ring-gray-300 dark:ring-gray-600">
            <button
              onClick={() => setView('list')}
              className={`px-3 py-1.5 ${view === 'list' ? 'bg-green-600 text-white' : 'bg-white dark:bg-gray-800'}`}
            >
              {t('availability.listView')}
            </button>
            <button
              onClick={() => setView('map')}
              className={`px-3 py-1.5 ${view === 'map' ? 'bg-green-600 text-white' : 'bg-white dark:bg-gray-800'}`}
            >
              {t('availability.mapView')}
            </button>
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1.5"
          >
            <option value="distance">{t('availability.sortDistance')}</option>
            <option value="price">{t('availability.sortPrice')}</option>
          </select>
        </div>
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3" role="status">
        {geo.usingDefault ? t('availability.defaultLocation') : t('availability.locationOn')}
      </p>
      {msg && <p className="text-sm text-green-700 dark:text-green-400 mb-3" role="status">{msg}</p>}

      {view === 'map' && inStock.length > 0 && (
        <div className="mb-4">
          <AvailabilityMap rows={inStock} center={[geo.lat, geo.lng]} />
        </div>
      )}

      {inStock.length === 0 ? (
        <EmptyBox message={t('availability.noAvailability')} />
      ) : (
        <ul className="space-y-3">
          {inStock.map((r) => (
            <li
              key={r.pharmacy.id}
              className="rounded-xl bg-white dark:bg-gray-800 p-4 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <h2 className="font-semibold">{r.pharmacy.nameEn}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{r.pharmacy.address}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {r.pharmacy.phone} · {r.pharmacy.hours}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-lg font-bold text-green-700 dark:text-green-400">
                  {r.price} {t('common.currency')}
                </p>
                <p className="text-sm text-gray-500">
                  {t('availability.quantity')}: {r.quantity} · {r.distanceKm} {t('common.km')}
                </p>
                <button
                  onClick={() => onReserve(r)}
                  disabled={!user || user.role !== 'patient'}
                  className="mt-2 px-4 py-1.5 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  title={!user ? t('availability.loginToReserve') : undefined}
                >
                  {user?.role === 'patient' ? t('availability.reserve') : t('availability.loginToReserve')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
