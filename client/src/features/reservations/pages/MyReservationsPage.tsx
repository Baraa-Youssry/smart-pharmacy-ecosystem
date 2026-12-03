import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import type { Reservation, ReservationStatus } from '../../../mock/types';
import { getMyReservations, updateReservationStatus } from '../../../services/reservationService';
import { getMedicine } from '../../../services/medicineService';
import { getPharmacyNames } from '../../../services/pharmacyService';
import { useAuth } from '../../auth/AuthContext';
import { Loading, ErrorBox, EmptyBox } from '../../../components/States';
import { Card } from '../../../components/ui/Card';
import { Badge, type BadgeTone } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';

const statusTone: Record<ReservationStatus, BadgeTone> = {
  pending: 'warning',
  confirmed: 'success',
  rejected: 'danger',
  cancelled: 'neutral',
};

/** Patient page: title + New search, 2-col reservation cards with footer actions. */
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

  const header = (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-ink">{t('reservations.title')}</h1>
        <p className="text-sm text-ink-muted mt-1">{t('reservations.subtitle')}</p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-primary text-white dark:text-slate-900 text-sm font-semibold hover:bg-primary-strong self-start sm:self-auto"
      >
        <Search size={16} aria-hidden="true" />
        {t('reservations.newSearch')}
      </Link>
    </div>
  );

  if (loading) return <div className="max-w-5xl mx-auto">{header}<div className="mt-6"><Loading /></div></div>;
  if (error)
    return (
      <div className="max-w-5xl mx-auto">
        {header}
        <div className="mt-6">
          <ErrorBox message={error} onRetry={load} />
        </div>
      </div>
    );
  if (items.length === 0)
    return (
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        {header}
        <EmptyBox message={t('reservations.noReservations')} />
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      {header}
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {items.map((r) => {
          const total = (r.unitPrice * r.quantity).toFixed(2);
          const canCancel = r.status === 'pending' || r.status === 'confirmed';
          const dimmed = r.status === 'cancelled' || r.status === 'rejected';
          return (
            <li key={r.id} className="h-full">
              <Card
                className={`p-5 h-full flex flex-col justify-between gap-4 ${
                  dimmed ? 'opacity-80' : ''
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold text-ink">
                        {names[r.id]?.med} × {r.quantity}
                      </h2>
                      <p className="text-sm text-ink-muted mt-0.5">{names[r.id]?.ph}</p>
                    </div>
                    <Badge tone={statusTone[r.status]}>{t(`reservations.${r.status}`)}</Badge>
                  </div>
                  <p className="text-sm text-ink-muted">
                    {new Date(r.createdAt).toLocaleString()} ·{' '}
                    {t('reservations.unitPrice')}: {r.unitPrice} {t('common.currency')}
                  </p>
                </div>
                <footer className="flex items-center justify-between gap-3 pt-3 border-t border-edge">
                  <span
                    className={`text-lg font-semibold tabular-nums ${
                      dimmed ? 'text-ink-muted' : 'text-ink'
                    }`}
                  >
                    {total} {t('common.currency')}
                  </span>
                  {canCancel ? (
                    <Button
                      variant="secondary"
                      shape="md"
                      onClick={() => onCancel(r.id)}
                      className="min-h-[40px] px-4"
                    >
                      {t('reservations.cancel')}
                    </Button>
                  ) : (
                    <Link
                      to="/"
                      className="text-sm font-semibold text-primary hover:underline min-h-[40px] inline-flex items-center"
                    >
                      {t('reservations.findAnother')}
                    </Link>
                  )}
                </footer>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
