import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Syringe, PillBottle } from 'lucide-react';
import type { Medicine } from '../../../mock/types';
import type { MedicineSummary } from '../../../services/medicineService';
import { Loading, ErrorBox, EmptyBox, RxBadge } from '../../../components/States';
import { Card } from '../../../components/ui/Card';

interface Props {
  results: Medicine[] | null;
  summaries: Record<string, MedicineSummary>;
  loading: boolean;
  error: string | null;
  hasQuery: boolean;
}

/** Result / popular medicine cards with icon tile, status badge, price footer. */
export function MedicineResults({ results, summaries, loading, error, hasQuery }: Props) {
  const { t } = useTranslation();

  return (
    <section aria-live="polite" className="py-10">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="text-2xl font-semibold text-ink">
            {hasQuery ? t('common.search') : t('home.popularTitle')}
          </h2>
          <p className="text-sm text-ink-muted">{t('home.popularSub')}</p>
        </div>
      </div>

      {loading && <Loading />}
      {error && <ErrorBox message={error} />}
      {!loading && !error && results && results.length === 0 && (
        <EmptyBox message={t('common.noResults')} />
      )}
      {!loading && !error && results && results.length > 0 && (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {results.map((m) => {
            const s = summaries[m.id];
            const hasStock = (s?.nearbyCount ?? 0) > 0;
            return (
              <li key={m.id} className="h-full">
                <Link to={`/availability/${m.id}`} className="block h-full group">
                  <Card className="p-5 h-full flex flex-col justify-between gap-4 group-hover:border-primary transition-colors">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="w-10 h-10 rounded-md bg-primary-soft flex items-center justify-center text-primary">
                          {m.rxRequired ? (
                            <Syringe size={20} aria-hidden="true" />
                          ) : (
                            <PillBottle size={20} aria-hidden="true" />
                          )}
                        </span>
                        {m.rxRequired ? (
                          <RxBadge />
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-success-bg text-success-text text-sm">
                            {hasStock
                              ? `${s.nearbyCount} ${t('home.nearby')}`
                              : t('availability.outOfStock')}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-ink">{m.nameEn}</h3>
                        <p className="text-sm text-ink-muted" dir="rtl">
                          {m.nameAr} · {m.activeIngredient}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-edge">
                      <span className="text-sm font-semibold text-ink tabular-nums">
                        {s?.minPrice != null
                          ? `${t('common.currency')} ${s.minPrice.toFixed(2)}`
                          : '—'}
                      </span>
                      <span className="text-sm text-primary">{t('home.searchCta')} →</span>
                    </div>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
