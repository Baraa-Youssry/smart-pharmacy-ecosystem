import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin, Phone, Clock, LogIn, PillBottle } from 'lucide-react';
import type { Medicine } from '../../../mock/types';
import { getMedicine, getAvailability, type AvailabilityRow } from '../../../services/medicineService';
import { createReservation } from '../../../services/reservationService';
import { useGeolocation } from '../../../hooks/useGeolocation';
import { useAuth } from '../../auth/AuthContext';
import { AvailabilityMap } from '../components/AvailabilityMap';
import { ReserveModal } from '../components/ReserveModal';
import { Loading, ErrorBox, EmptyBox, RxBadge } from '../../../components/States';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';

type SortKey = 'distance' | 'price';

/** Split layout: medicine summary + pharmacy list (left) + sticky map (right), like the reference. */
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
  const [msg, setMsg] = useState<string | null>(null);
  const [target, setTarget] = useState<AvailabilityRow | null>(null);

  const load = () => {
    if (!geo.ready) return;
    setLoading(true);
    setError(null);
    Promise.all([getMedicine(medicineId), getAvailability(medicineId, geo.lat, geo.lng)])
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

  const onConfirmReserve = async (quantity: number) => {
    if (!user || !target) return;
    await createReservation(user.id, target.pharmacy.id, medicineId, quantity);
    setMsg(t('availability.reserveSuccess'));
    load();
  };

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!medicine) return <EmptyBox message={t('errors.notFound')} />;

  const statusTone = (qty: number) =>
    qty === 0 ? 'danger' : qty <= 5 ? 'warning' : 'success';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: medicine summary + list */}
      <section className="lg:col-span-7 flex flex-col gap-5">
        {/* Medicine summary card */}
        <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="w-12 h-12 rounded-lg bg-primary-soft flex items-center justify-center text-primary shrink-0">
              <PillBottle size={26} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold text-ink">{medicine.nameEn}</h1>
                {medicine.rxRequired && <RxBadge />}
              </div>
              <p className="text-sm text-ink-muted mt-1" dir="rtl">
                {medicine.nameAr} · {medicine.activeIngredient}
              </p>
            </div>
          </div>
          <div className="text-start sm:text-end shrink-0">
            <label
              htmlFor="avail-sort"
              className="block text-sm text-ink-muted mb-1"
            >
              {t('common.sort')}
            </label>
            <select
              id="avail-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="min-h-[44px] rounded-md border border-edge bg-surface px-3 text-sm text-ink focus:ring-2 focus:ring-primary"
            >
              <option value="distance">{t('availability.sortDistance')}</option>
              <option value="price">{t('availability.sortPrice')}</option>
            </select>
            <p className="text-sm font-semibold text-primary mt-1">
              {inStock.length} {t('availability.pharmacyCount')}
            </p>
          </div>
        </Card>

        <p className="text-xs text-ink-muted" role="status">
          {geo.usingDefault ? t('availability.defaultLocation') : t('availability.locationOn')}
        </p>
        {msg && (
          <p className="text-sm text-primary font-medium" role="status">
            {msg}
          </p>
        )}

        {sorted.length === 0 ? (
          <EmptyBox message={t('availability.noAvailability')} />
        ) : (
          <ul className="flex flex-col gap-4">
            {sorted.map((r) => {
              const tone = statusTone(r.quantity);
              const stockLabel =
                r.quantity === 0
                  ? t('availability.outOfStock')
                  : tone === 'warning'
                    ? `${t('availability.lowStock')} (${r.quantity})`
                    : `${t('availability.inStock')} (${r.quantity})`;
              return (
                <li key={r.pharmacy.id}>
                  <Card
                    className={`p-5 flex flex-col gap-4 ${
                      target?.pharmacy.id === r.pharmacy.id ? 'border-2 border-primary' : ''
                    } ${r.quantity === 0 ? 'opacity-80' : ''}`}
                  >
                    <header className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-lg font-semibold text-ink">{r.pharmacy.nameEn}</h2>
                        <p className="text-sm text-ink-muted mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={14} aria-hidden="true" />
                            {r.distanceKm} {t('common.km')} · {r.pharmacy.address}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={14} aria-hidden="true" /> {r.pharmacy.hours}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Phone size={14} aria-hidden="true" /> {r.pharmacy.phone}
                          </span>
                        </p>
                      </div>
                      <Badge tone={tone}>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            tone === 'success'
                              ? 'bg-success'
                              : tone === 'warning'
                                ? 'bg-notice-text'
                                : 'bg-danger'
                          }`}
                          aria-hidden="true"
                        />
                        {stockLabel}
                      </Badge>
                    </header>

                    <footer className="flex items-center justify-between gap-3 pt-3 border-t border-edge">
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-semibold text-ink tabular-nums">
                          {r.price.toFixed(2)} {t('common.currency')}
                        </span>
                      </div>
                      {r.quantity > 0 ? (
                        user?.role === 'patient' ? (
                          <Button onClick={() => setTarget(r)}>{t('availability.reserve')}</Button>
                        ) : !user ? (
                          <Link
                            to="/login"
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-md border border-edge text-sm font-semibold text-ink hover:border-primary"
                          >
                            <LogIn size={16} aria-hidden="true" />
                            {t('availability.loginToReserve')}
                          </Link>
                        ) : null
                      ) : (
                        <span className="text-sm text-ink-muted">{t('availability.unavailable')}</span>
                      )}
                    </footer>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Right: sticky map */}
      <aside className="lg:col-span-5 lg:sticky lg:top-28">
        <Card className="overflow-hidden">
          <div className="px-5 py-3 border-b border-edge flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink">{t('availability.mapView')}</span>
            <span className="text-sm text-ink-muted">{t('availability.mapRegion')}</span>
          </div>
          {inStock.length > 0 ? (
            <AvailabilityMap rows={inStock} center={[geo.lat, geo.lng]} />
          ) : (
            <div className="h-64 flex items-center justify-center bg-surface-2 text-sm text-ink-muted">
              {t('availability.noAvailability')}
            </div>
          )}
        </Card>
      </aside>

      <ReserveModal
        open={!!target}
        onClose={() => setTarget(null)}
        medicineName={medicine.nameEn}
        pharmacyName={target?.pharmacy.nameEn ?? ''}
        unitPrice={target?.price ?? 0}
        availableQty={target?.quantity ?? 0}
        rxRequired={medicine.rxRequired}
        onConfirm={onConfirmReserve}
      />
    </div>
  );
}
