import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Stethoscope,
  Pill,
  Syringe,
  Sun,
  HeartPulse,
  Droplets,
  Wind,
  Activity,
  Sparkles,
  MapPin,
  ClipboardCheck,
  PillBottle,
  type LucideIcon,
} from 'lucide-react';
import type { Medicine } from '../../../mock/types';
import {
  searchMedicines,
  getCategories,
  getMedicineSummaries,
  type MedicineSummary,
} from '../../../services/medicineService';
import { Loading, ErrorBox, EmptyBox, RxBadge } from '../../../components/States';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';

const categoryIcons: Record<string, LucideIcon> = {
  Painkillers: Pill,
  Antibiotics: Syringe,
  Vitamins: Sun,
  Allergy: Wind,
  'Heart & BP': HeartPulse,
  Diabetes: Droplets,
  Asthma: Wind,
  Digestive: Activity,
  Skin: Sparkles,
};

function categoryIcon(name: string): LucideIcon {
  return categoryIcons[name] ?? Pill;
}

/** Home = gradient hero + pill search + category chips + result/popular cards + how-it-works. */
export function HomePage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';

  const [input, setInput] = useState(q);
  const [categories, setCategories] = useState<string[]>([]);
  const [results, setResults] = useState<Medicine[] | null>(null);
  const [summaries, setSummaries] = useState<Record<string, MedicineSummary>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Search whenever q/category in the URL changes.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    searchMedicines(q, category)
      .then(async (rows) => {
        if (cancelled) return;
        setResults(rows);
        const sums = await getMedicineSummaries(rows.map((m) => m.id));
        if (!cancelled) setSummaries(sums);
      })
      .catch(() => {
        if (!cancelled) setError(t('errors.generic'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [q, category, t]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (input.trim()) next.set('q', input.trim());
    if (category) next.set('category', category);
    setSearchParams(next);
  };

  const onCategory = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== category) next.set('category', value);
    else next.delete('category');
    setSearchParams(next);
  };

  const hasQuery = q !== '' || category !== '';
  const chips = ['All', ...categories];

  return (
    <div>
      {/* Hero */}
      <section className="rounded-card border border-edge bg-gradient-to-b from-primary-soft/45 via-bg to-bg py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 text-center flex flex-col items-center gap-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface border border-edge shadow-sm">
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
            <span className="text-sm text-ink-muted">{t('home.liveBadge')}</span>
          </div>

          <h1 className="text-[28px] sm:text-[40px] leading-tight font-semibold text-ink text-balance">
            {t('home.title')}
          </h1>
          <p className="text-base sm:text-lg text-ink-muted max-w-2xl">{t('home.description')}</p>

          {/* Search bar wrapped in a surface card */}
          <form
            onSubmit={onSubmit}
            className="w-full max-w-3xl bg-surface p-2 rounded-card border border-edge shadow-card flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            <div className="relative flex-1 flex items-center">
              <Search
                size={18}
                className="absolute start-4 text-ink-muted pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('home.searchPlaceholder')}
                aria-label={t('home.searchLabel')}
                className="w-full min-h-[48px] sm:h-12 ps-11 pe-4 rounded-md border-0 bg-transparent text-ink placeholder:text-ink-muted focus:outline-none focus:ring-0"
              />
            </div>
            <Button type="submit" className="min-h-[48px] sm:h-12 shrink-0">
              {t('home.searchCta')}
            </Button>
          </form>

          {/* Category chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {chips.map((c) => {
              const active = c === 'All' ? category === '' : category === c;
              const Icon = c === 'All' ? Pill : categoryIcon(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => onCategory(c === 'All' ? '' : c)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium min-h-[40px] transition-colors ${
                    active
                      ? 'bg-primary text-white dark:text-slate-900'
                      : 'bg-surface border border-edge text-ink hover:border-primary'
                  }`}
                >
                  <Icon size={16} className={active ? '' : 'text-primary'} aria-hidden="true" />
                  {c === 'All' ? t('common.all') : c}
                </button>
              );
            })}
          </div>

          <p className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <Stethoscope size={14} aria-hidden="true" />
            {t('home.notMedicalAdvice')}
          </p>
        </div>
      </section>

      {/* Results / popular medicines */}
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
                        <span className="text-sm text-primary">
                          {t('home.searchCta')} →
                        </span>
                      </div>
                    </Card>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* How it works */}
      <section className="pb-10">
        <div className="p-6 sm:p-8 rounded-card bg-surface border border-edge shadow-card">
          <h2 className="text-2xl font-semibold text-ink mb-5">{t('home.howTitle')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Search, title: t('home.step1'), desc: t('home.step1d') },
              { icon: MapPin, title: t('home.step2'), desc: t('home.step2d') },
              { icon: ClipboardCheck, title: t('home.step3'), desc: t('home.step3d') },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary-soft flex items-center justify-center text-primary shrink-0">
                  <Icon size={24} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-ink mb-1">{title}</h3>
                  <p className="text-sm text-ink-muted">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
