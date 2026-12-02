import { useTranslation } from 'react-i18next';
import { StockPanel } from '../components/StockPanel';
import { IncomingPanel } from '../components/IncomingPanel';

/** Pharmacy dashboard: manage my stock + handle incoming reservations. */
export function PharmacyDashboardPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-bold">{t('pharmacy.dashboard')}</h1>
      <StockPanel />
      <IncomingPanel />
    </div>
  );
}
