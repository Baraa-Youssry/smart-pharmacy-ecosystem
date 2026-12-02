import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarX2 } from 'lucide-react';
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
  if (items.length === 0) {
    return <EmptyBox message={t('reservations.noReservations')} />;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <CalendarX2 size={24} className="text-primary" aria-hidden="true" />
        {t('reservations.title')}
      </h1>
      <ul className="space-y-3">
        {items.map((r) => (
          <li key={r.id}>
            <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-ink">
                  {names[r.id]?.med} · {names[r.id]?.ph}
                </p>
                <p className="text-sm text-ink-muted">
                  {t('reservations.quantity')}: {r.quantity} ·{' '}
                  {t('reservations.unitPrice')}: {r.unitPrice} {t('common.currency')} ·{' '}
                  {t('reservations.total')}: {(r.unitPrice * r.quantity).toFixed(2)}{' '}
                  {t('common.currency')}
                </p>
                <p className="text-xs text-ink-muted mt-1">
                  {new Date(r.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone={statusTone[r.status]}>{t(`reservations.${r.status}`)}</Badge>
                {r.status === 'pending' && (
                  <Button variant="danger" onClick={() => onCancel(r.id)}>
                    {t('reservations.cancel')}
                  </Button>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
