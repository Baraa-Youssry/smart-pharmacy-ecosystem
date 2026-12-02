import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Medicine, StockItem } from '../../../mock/types';
import { getMyStock, addStock, updateStock, deleteStock } from '../../../services/stockService';
import { searchMedicines } from '../../../services/medicineService';
import { useAuth } from '../../auth/AuthContext';
import { Loading, ErrorBox, EmptyBox } from '../../../components/States';

/**
 * Stock CRUD for the logged-in pharmacy owner.
 * Every service call receives the userId — ownership is checked inside the service.
 */
export function StockPanel() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();

  const [items, setItems] = useState<StockItem[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  // Add-form state
  const [medId, setMedId] = useState('');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    Promise.all([getMyStock(user.id), searchMedicines('', '')])
      .then(([s, m]) => {
        setItems(s);
        setMedicines(m);
      })
      .catch((e: unknown) => setError(e instanceof Error ? t(e.message) : t('errors.generic')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, t, i18n.language]);

  const medName = (id: string) => {
    const m = medicines.find((x) => x.id === id);
    if (!m) return `#${id}`;
    return i18n.language === 'ar' ? m.nameAr : m.nameEn;
  };

  const resetForm = () => {
    setMedId('');
    setPrice('');
    setQty('');
    setEditingId(null);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setFlash(null);
    try {
      const p = Number(price);
      const q = Number(qty);
      if (!medId || Number.isNaN(p) || Number.isNaN(q)) {
        setError(t('validation.required'));
        return;
      }
      if (editingId) {
        await updateStock(user.id, editingId, p, q);
        setFlash(t('pharmacy.stockUpdated'));
      } else {
        await addStock(user.id, medId, p, q);
        setFlash(t('pharmacy.stockAdded'));
      }
      resetForm();
      load();
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t('errors.generic'));
    }
  };

  const onEdit = (item: StockItem) => {
    setEditingId(item.id);
    setMedId(item.medicineId);
    setPrice(String(item.price));
    setQty(String(item.quantity));
  };

  const onDelete = async (id: string) => {
    if (!user) return;
    try {
      await deleteStock(user.id, id);
      setFlash(t('pharmacy.stockDeleted'));
      load();
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t('errors.generic'));
    }
  };

  if (loading) return <Loading />;
  if (error && items.length === 0) return <ErrorBox message={error} onRetry={load} />;

  const inputCls =
    'rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none';

  return (
    <section>
      <h2 className="text-lg font-semibold mb-3">{t('pharmacy.myStock')}</h2>
      {flash && <p className="text-sm text-green-700 dark:text-green-400 mb-2" role="status">{flash}</p>}
      {error && <p className="text-sm text-red-600 dark:text-red-400 mb-2" role="alert">{error}</p>}

      <form onSubmit={onSubmit} className="flex flex-wrap gap-2 items-end mb-4 p-3 rounded-lg bg-white dark:bg-gray-800 ring-1 ring-gray-200 dark:ring-gray-700">
        <label className="text-sm">
          <span className="block mb-1 text-gray-600 dark:text-gray-400">{t('pharmacy.medicine')}</span>
          <select value={medId} onChange={(e) => setMedId(e.target.value)} disabled={!!editingId} className={inputCls}>
            <option value="">{t('pharmacy.selectMedicine')}</option>
            {medicines.map((m) => (
              <option key={m.id} value={m.id}>{m.nameEn}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="block mb-1 text-gray-600 dark:text-gray-400">{t('pharmacy.price')}</span>
          <input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
        </label>
        <label className="text-sm">
          <span className="block mb-1 text-gray-600 dark:text-gray-400">{t('pharmacy.quantity')}</span>
          <input type="number" min="0" step="1" value={qty} onChange={(e) => setQty(e.target.value)} className={inputCls} />
        </label>
        <button type="submit" className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700">
          {editingId ? t('pharmacy.update') : t('pharmacy.addStock')}
        </button>
        {editingId && (
          <button type="button" onClick={resetForm} className="px-3 py-2 rounded-lg text-sm bg-gray-100 dark:bg-gray-700">
            {t('common.cancel')}
          </button>
        )}
      </form>

      {items.length === 0 ? (
        <EmptyBox message={t('pharmacy.noStock')} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm bg-white dark:bg-gray-800 rounded-lg ring-1 ring-gray-200 dark:ring-gray-700">
            <thead>
              <tr className="text-left border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
                <th className="p-3">{t('pharmacy.medicine')}</th>
                <th className="p-3">{t('pharmacy.price')}</th>
                <th className="p-3">{t('pharmacy.quantity')}</th>
                <th className="p-3">{t('pharmacy.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id} className="border-b border-gray-100 dark:border-gray-700/50 last:border-0">
                  <td className="p-3 font-medium">{medName(s.medicineId)}</td>
                  <td className="p-3">{s.price}</td>
                  <td className="p-3">{s.quantity}</td>
                  <td className="p-3 space-x-2">
                    <button onClick={() => onEdit(s)} className="text-green-700 dark:text-green-400 hover:underline">
                      {t('common.edit')}
                    </button>
                    <button onClick={() => onDelete(s.id)} className="text-red-600 dark:text-red-400 hover:underline">
                      {t('common.delete')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
