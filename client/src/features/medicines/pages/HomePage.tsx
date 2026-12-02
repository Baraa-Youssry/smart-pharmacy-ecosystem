import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Medicine } from '../../../mock/types';
import { searchMedicines, getCategories } from '../../../services/medicineService';
import { Loading, ErrorBox, EmptyBox, RxBadge } from '../../../components/States';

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
      <section className="text-center py-10">
        <h1 className="text-3xl sm:text-4xl font-bold">
          {t('home.title')} <span className="text-green-600 dark:text-green-400">{t('home.subtitle')}</span>
        </h1>
        <p className="mt-3 text-gray-600 dark:text-gray-400 max-w-xl mx-auto">{t('home.description')}</p>

        <form onSubmit={onSubmit} className="mt-6 max-w-xl mx-auto flex flex-col sm:flex-row gap-2">
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('home.searchPlaceholder')}
            aria-label={t('home.searchLabel')}
            className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-2.5 focus:ring-2 focus:ring-green-500 outline-none"
          />
          <select
            value={category}
            onChange={(e) => onCategory(e.target.value)}
            aria-label={t('availability.title')}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2.5 focus:ring-2 focus:ring-green-500 outline-none"
          >
            <option value="">{t('common.all')}</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700"
          >
            {t('common.search')}
          </button>
        </form>

        <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">{t('home.notMedicalAdvice')}</p>
      </section>

      <section aria-live="polite">
        {loading && <Loading />}
        {error && <ErrorBox message={error} />}
        {!loading && !error && results && results.length === 0 && (
          <EmptyBox message={t('common.noResults')} />
        )}
        {!loading && !error && results && results.length > 0 && (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {results.map((m) => (
              <li key={m.id}>
                <Link
                  to={`/availability/${m.id}`}
                  className="block rounded-xl bg-white dark:bg-gray-800 p-4 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700 hover:ring-green-400 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold">{m.nameEn}</h2>
                    {m.rxRequired && <RxBadge />}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1" dir="rtl">{m.nameAr}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">{m.activeIngredient}</p>
                  <p className="text-xs text-green-700 dark:text-green-400 mt-1">{m.categoryEn}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
