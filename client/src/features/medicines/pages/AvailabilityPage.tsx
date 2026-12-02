import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin, Phone, Clock, LogIn } from 'lucide-react';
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
import { Tabs } from '../../../components/ui/Tabs';

type SortKey = 'distance' | 'price';
type ViewKey = 'list' | 'map';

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
  const [view, setView] = useState<ViewKey>('list');
  const [msg, setMsg] = useState<string | null>(null);
  const [target, setTarget] = useState<AvailabilityRow | null>(null); // modal row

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
    load(); // refresh quantities
  };

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!medicine) return <EmptyBox message={t('errors.notFound')} />;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold flex flex-wrap items-center gap-2">
            {medicine.nameEn}
            <span dir="rtl" className="text-lg font-normal text-ink-muted">
              {medicine.nameAr}
            </span>
            {medicine.rxRequired && <RxBadge />}
          </h1>
          <p className="text-sm text-ink-muted mt-1">{medicine.activeIngredient}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Tabs
            ariaLabel={t('availability.title')}
            value={view}
            onChange={setView}
            items={[
              { value: 'list', label: t('availability.listView') },
              { value: 'map', label: t('availability.mapView') },
            ]}
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label={t('common.sort')}
            className="min-h-[44px] rounded-xl border border-edge bg-surface px-3 text-sm text-ink focus:ring-2 focus:ring-primary"
          >
            <option value="distance">{t('availability.sortDistance')}</option>
            <option value="price">{t('availability.sortPrice')}</option>
          </select>
        </div>
      </div>

      <p className="text-xs text-ink-muted mb-4" role="status">
        {geo.usingDefault ? t('availability.defaultLocation') : t('availability.locationOn')}
      </p>
      {msg && (
        <p className="text-sm text-primary font-medium mb-3" role="status">
          {msg}
        </p>
      )}

      {view === 'map' && inStock.length > 0 && (
        <div className="mb-5">
          <AvailabilityMap rows={inStock} center={[geo.lat, geo.lng]} />
        </div>
      )}

      {view === 'list' &&
        (inStock.length === 0 ? (
          <EmptyBox message={t('availability.noAvailability')} />
        ) : (
          <ul className="space-y-4">
            {inStock.map((r) => (
              <li key={r.pharmacy.id}>
                <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-semibold text-ink">{r.pharmacy.nameEn}</h2>
                      <Badge tone="success">{t('availability.inStock')}</Badge>
                    </div>
                    <p className="text-sm text-ink-muted mt-1 flex items-center gap-1.5">
                      <MapPin size={14} aria-hidden="true" /> {r.pharmacy.address}
                    </p>
                    <p className="text-sm text-ink-muted mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone size={14} aria-hidden="true" /> {r.pharmacy.phone}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={14} aria-hidden="true" /> {r.pharmacy.hours}
                      </span>
                    </p>
                  </div>

                  <div className="text-end">
                    <p className="text-xl font-bold text-primary">
                      {r.price} {t('common.currency')}
                    </p>
                    <p className="text-sm text-ink-muted">
                      {t('availability.quantity')}: {r.quantity} · {r.distanceKm} {t('common.km')}
                    </p>

                    {/* Reserve is patient-only; others get a prompt or nothing. */}
                    {user?.role === 'patient' ? (
                      <Button className="mt-2" onClick={() => setTarget(r)}>
                        {t('availability.reserve')}
                      </Button>
                    ) : !user ? (
                      <Link
                        to="/login"
                        className="mt-2 inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-edge text-sm font-semibold text-ink hover:border-primary"
                      >
                        <LogIn size={16} aria-hidden="true" />
                        {t('availability.loginToReserve')}
                      </Link>
                    ) : null}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        ))}

      <ReserveModal
        open={!!target}
        onClose={() => setTarget(null)}
        medicineName={medicine.nameEn}
        pharmacyName={target?.pharmacy.nameEn ?? ''}
        unitPrice={target?.price ?? 0}
        availableQty={target?.quantity ?? 0}
        onConfirm={onConfirmReserve}
      />
    </div>
  );
}
