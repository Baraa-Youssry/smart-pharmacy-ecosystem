import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard } from 'lucide-react';
import { StockPanel } from '../components/StockPanel';
import { IncomingPanel } from '../components/IncomingPanel';
import { Tabs } from '../../../components/ui/Tabs';

type DashboardTab = 'stock' | 'reservations';

/** Pharmacy dashboard: manage my stock + handle incoming reservations (tabbed). */
export function PharmacyDashboardPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<DashboardTab>('stock');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <LayoutDashboard size={24} className="text-primary" aria-hidden="true" />
          {t('pharmacy.dashboard')}
        </h1>
        <Tabs
          ariaLabel={t('pharmacy.dashboard')}
          value={tab}
          onChange={setTab}
          items={[
            { value: 'stock', label: t('pharmacy.myStock') },
            { value: 'reservations', label: t('reservations.incoming') },
          ]}
        />
      </div>

      {tab === 'stock' ? <StockPanel /> : <IncomingPanel />}
    </div>
  );
}
