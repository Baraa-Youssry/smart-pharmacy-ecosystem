import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Boxes, AlertTriangle, Clock } from 'lucide-react';
import { StockPanel } from '../components/StockPanel';
import { IncomingPanel } from '../components/IncomingPanel';
import { Tabs } from '../../../components/ui/Tabs';
import { StatCard } from '../../../components/ui/StatCard';
import { Button } from '../../../components/ui/Button';
import { getMyStock } from '../../../services/stockService';
import { getIncomingReservations } from '../../../services/reservationService';
import { useAuth } from '../../auth/AuthContext';

type DashboardTab = 'stock' | 'reservations';

/** Pharmacy dashboard: header, 3 KPI cards, underline tabs (Stock | Reservations). */
export function PharmacyDashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [tab, setTab] = useState<DashboardTab>('stock');
  const [skus, setSkus] = useState(0);
  const [low, setLow] = useState(0);
  const [pending, setPending] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([getMyStock(user.id), getIncomingReservations(user.id)])
      .then(([stock, incoming]) => {
        if (cancelled) return;
        setSkus(stock.length);
        setLow(stock.filter((s) => s.quantity <= 5).length);
        setPending(incoming.filter((r) => r.status === 'pending').length);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, tab]); // refresh when tab changes (after stock/res changes)

  const focusAdd = () => {
    setTab('stock');
    document.getElementById('stock-add-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('stock-medicine')?.focus();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header: title + subtitle + Add medicine CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">{t('pharmacy.dashboard')}</h1>
          <p className="text-sm text-ink-muted mt-1">{t('pharmacy.dashboardSubtitle')}</p>
        </div>
        <Button onClick={focusAdd} className="min-h-[48px]">
          <Plus size={18} aria-hidden="true" />
          {t('pharmacy.addMedicine')}
        </Button>
      </div>

      {/* 3 KPI cards: text left, colored icon tile right */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5" aria-label={t('pharmacy.stats')}>
        <StatCard icon={Boxes} tone="success" label={t('pharmacy.statSkus')} value={skus} />
        <StatCard icon={AlertTriangle} tone="warning" label={t('pharmacy.statLow')} value={low} hint={t('pharmacy.statLowHint')} />
        <StatCard icon={Clock} tone="primary" label={t('pharmacy.statPending')} value={pending} hint={t('pharmacy.statIncoming')} />
      </section>

      {/* Underline tabs with count badge on Reservations */}
      <section className="flex flex-col gap-5">
        <Tabs
          ariaLabel={t('pharmacy.dashboard')}
          value={tab}
          onChange={setTab}
          items={[
            { value: 'stock', label: t('pharmacy.tabStock') },
            { value: 'reservations', label: t('pharmacy.tabReservations'), count: pending },
          ]}
        />
        {tab === 'stock' ? <StockPanel /> : <IncomingPanel />}
      </section>
    </div>
  );
}
