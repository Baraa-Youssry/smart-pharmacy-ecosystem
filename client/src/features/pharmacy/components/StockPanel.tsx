import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { PackagePlus, Search } from 'lucide-react';
import type { Medicine, StockItem } from '../../../mock/types';
import { getMyStock, addStock, updateStock, deleteStock } from '../../../services/stockService';
import { searchMedicines } from '../../../services/medicineService';
import { useAuth } from '../../auth/AuthContext';
import { Loading, ErrorBox } from '../../../components/States';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { StockTable } from './StockTable';

/** Stock CRUD for the logged-in pharmacy owner (ownership checked in the service). */
export function StockPanel() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();

  const [items, setItems] = useState<StockItem[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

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
  }, [user, t, i18n.language]);

  const medOf = (id: string) => medicines.find((x) => x.id === id);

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
    document.getElementById('stock-add-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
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

  const needle = filter.trim().toLowerCase();
  const visible = items.filter((s) => {
    if (!needle) return true;
    const m = medOf(s.medicineId);
    return (
      (m?.nameEn.toLowerCase().includes(needle) ?? false) ||
      (m?.nameAr.includes(filter.trim()) ?? false)
    );
  });

  return (
    <section className="flex flex-col gap-4">
      {flash && (
        <p className="text-sm text-primary font-medium" role="status">
          {flash}
        </p>
      )}
      {error && (
        <p className="text-sm text-danger font-medium" role="alert">
          {error}
        </p>
      )}

      <Card className="p-4">
        <div id="stock-add-form" className="scroll-mt-28">
          <h2 className="font-semibold text-ink mb-3 flex items-center gap-2">
            <PackagePlus size={18} className="text-primary" aria-hidden="true" />
            {editingId ? t('pharmacy.update') : t('pharmacy.addStock')}
          </h2>
          <form onSubmit={onSubmit} className="flex flex-wrap gap-3 items-end">
            <label className="text-sm">
              <span className="block mb-1.5 text-ink-muted">{t('pharmacy.medicine')}</span>
              <select
                id="stock-medicine"
                value={medId}
                onChange={(e) => setMedId(e.target.value)}
                disabled={!!editingId}
                className="min-h-[44px] rounded-md border border-edge bg-surface px-3 text-sm text-ink focus:ring-2 focus:ring-primary disabled:opacity-60"
              >
                <option value="">{t('pharmacy.selectMedicine')}</option>
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nameEn}
                  </option>
                ))}
              </select>
            </label>
            <div className="w-32">
              <Input
                type="number"
                min="0"
                step="0.01"
                label={t('pharmacy.price')}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="w-28">
              <Input
                type="number"
                min="0"
                step="1"
                label={t('pharmacy.quantity')}
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
            </div>
            <Button type="submit">
              {editingId ? t('pharmacy.update') : t('pharmacy.addStock')}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                {t('common.cancel')}
              </Button>
            )}
          </form>
        </div>
      </Card>

      <div className="relative max-w-md w-full">
        <Search
          size={18}
          className="absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={t('pharmacy.filterPlaceholder')}
          aria-label={t('pharmacy.filterPlaceholder')}
          className="w-full min-h-[48px] ps-11 pe-4 rounded-md border border-edge bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <StockTable
        items={visible}
        medicines={medicines}
        language={i18n.language}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </section>
  );
}
