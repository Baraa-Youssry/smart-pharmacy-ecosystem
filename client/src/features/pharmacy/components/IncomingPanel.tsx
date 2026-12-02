import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Inbox, CheckCircle2, XCircle } from 'lucide-react';
import type { Reservation, ReservationStatus } from '../../../mock/types';
import { getIncomingReservations, updateReservationStatus } from '../../../services/reservationService';
import { getMedicine } from '../../../services/medicineService';
import { useAuth } from '../../auth/AuthContext';
import { Loading, ErrorBox, EmptyBox } from '../../../components/States';
import { Card } from '../../../components/ui/Card';
import { Badge, type BadgeTone } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { StatCard } from '../../../components/ui/StatCard';

const statusTone: Record<ReservationStatus, BadgeTone> = {
  pending: 'warning',
  confirmed: 'success',
  rejected: 'danger',
  cancelled: 'neutral',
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

  const pending = items.filter((r) => r.status === 'pending').length;

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <StatCard icon={Inbox} label={t('pharmacy.statIncoming')} value={items.length} />
        <StatCard icon={CheckCircle2} label={t('pharmacy.statPending')} value={pending} />
      </div>

      {error && (
        <p className="text-sm text-danger font-medium" role="alert">
          {error}
        </p>
      )}
      {items.length === 0 ? (
        <EmptyBox message={t('reservations.noIncoming')} />
      ) : (
        <ul className="space-y-3">
          {items.map((r) => (
            <li key={r.id}>
              <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-ink">
                    {medNames[r.medicineId] ?? `#${r.medicineId}`}
                  </p>
                  <p className="text-sm text-ink-muted">
                    {t('reservations.patient')}: #{r.patientId} ·{' '}
                    {t('reservations.quantity')}: {r.quantity} ·{' '}
                    {t('reservations.total')}:{' '}
                    {(r.unitPrice * r.quantity).toFixed(2)} {t('common.currency')}
                  </p>
                  <p className="text-xs text-ink-muted mt-1">
                    {new Date(r.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={statusTone[r.status]}>{t(`reservations.${r.status}`)}</Badge>
                  {r.status === 'pending' && (
                    <>
                      <Button onClick={() => setStatus(r.id, 'confirmed')}>
                        <CheckCircle2 size={16} aria-hidden="true" />
                        {t('reservations.confirm')}
                      </Button>
                      <Button variant="danger" onClick={() => setStatus(r.id, 'rejected')}>
                        <XCircle size={16} aria-hidden="true" />
                        {t('reservations.reject')}
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
