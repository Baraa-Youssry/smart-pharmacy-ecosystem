import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { Reservation, ReservationStatus } from '../../../mock/types';
import { getIncomingReservations, updateReservationStatus } from '../../../services/reservationService';
import { getMedicine } from '../../../services/medicineService';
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

/** Incoming reservations: horizontal cards with Reject (md) + Confirm (pill). */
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
    <section className="flex flex-col gap-4">
      {error && (
        <p className="text-sm text-danger font-medium" role="alert">
          {error}
        </p>
      )}
      {items.length === 0 ? (
        <EmptyBox message={t('reservations.noIncoming')} />
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((r) => (
            <li key={r.id}>
              <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-ink">
                      {medNames[r.medicineId] ?? `#${r.medicineId}`} × {r.quantity}
                    </h3>
                    <Badge tone={statusTone[r.status]}>{t(`reservations.${r.status}`)}</Badge>
                  </div>
                  <p className="text-sm text-ink-muted mt-1">
                    {(r.unitPrice * r.quantity).toFixed(2)} {t('common.currency')} ·{' '}
                    {t('reservations.patient')}: #{r.patientId} ·{' '}
                    {new Date(r.createdAt).toLocaleString()}
                  </p>
                </div>
                {r.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      shape="md"
                      onClick={() => setStatus(r.id, 'rejected')}
                      className="text-danger border-danger/40 hover:bg-danger-bg"
                    >
                      <XCircle size={16} aria-hidden="true" />
                      {t('reservations.reject')}
                    </Button>
                    <Button onClick={() => setStatus(r.id, 'confirmed')}>
                      <CheckCircle2 size={16} aria-hidden="true" />
                      {t('reservations.confirm')}
                    </Button>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
