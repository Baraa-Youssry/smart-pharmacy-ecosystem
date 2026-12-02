import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Stethoscope } from 'lucide-react';
import type { Medicine } from '../../../mock/types';
import { searchMedicines, getCategories } from '../../../services/medicineService';
import { Loading, ErrorBox, EmptyBox, RxBadge } from '../../../components/States';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';

/** Home = landing hero + medicine search results. */
export function HomePage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';

  const [input, setInput] = useState(q);
  const [categories, setCategories] = useState<string[]>([]);
  const [results, setResults] = useState<Medicine[] | null>(null);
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
      .then((rows) => {
        if (!cancelled) setResults(rows);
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
    if (value) next.set('category', value);
    else next.delete('category');
    setSearchParams(next);
  };

  return (
    <div>
      <section className="text-center py-12">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
          {t('home.title')}{' '}
          <span className="text-primary">{t('home.subtitle')}</span>
        </h1>
        <p className="mt-4 text-ink-muted max-w-xl mx-auto">{t('home.description')}</p>

        <form onSubmit={onSubmit} className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute inset-y-0 start-4 my-auto text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('home.searchPlaceholder')}
              aria-label={t('home.searchLabel')}
              className="w-full min-h-[52px] rounded-xl border border-edge bg-surface ps-11 pe-4 text-ink placeholder:text-ink-muted shadow-card focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <select
            value={category}
            onChange={(e) => onCategory(e.target.value)}
            aria-label={t('common.all')}
            className="min-h-[52px] rounded-xl border border-edge bg-surface px-4 text-ink focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">{t('common.all')}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <Button type="submit" className="min-h-[52px] px-6">
            {t('common.search')}
          </Button>
        </form>

        <p className="mt-5 inline-flex items-center gap-1.5 text-xs text-ink-muted">
          <Stethoscope size={14} aria-hidden="true" />
          {t('home.notMedicalAdvice')}
        </p>
      </section>

      <section aria-live="polite">
        {loading && <Loading />}
        {error && <ErrorBox message={error} />}
        {!loading && !error && results && results.length === 0 && (
          <EmptyBox message={t('common.noResults')} />
        )}
        {!loading && !error && results && results.length > 0 && (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((m) => (
              <li key={m.id}>
                <Link to={`/availability/${m.id}`} className="block h-full">
                  <Card className="p-5 h-full hover:border-primary transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-semibold text-ink">{m.nameEn}</h2>
                      {m.rxRequired && <RxBadge />}
                    </div>
                    <p className="text-sm text-ink-muted mt-1" dir="rtl">
                      {m.nameAr}
                    </p>
                    <p className="text-sm text-ink-muted mt-3">{m.activeIngredient}</p>
                    <p className="mt-3 inline-block rounded-full bg-primary-soft text-primary text-xs font-semibold px-2.5 py-1">
                      {m.categoryEn}
                    </p>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
