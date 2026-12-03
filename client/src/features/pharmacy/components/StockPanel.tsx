import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { PackagePlus, Search } from 'lucide-react';
import type { Medicine, StockItem } from '../../../mock/types';
import { getMyStock, addStock, updateStock, deleteStock } from '../../../services/stockService';
import { searchMedicines } from '../../../services/medicineService';
import { useAuth } from '../../auth/AuthContext';
import { Loading, ErrorBox, EmptyBox } from '../../../components/States';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Badge, type BadgeTone } from '../../../components/ui/Badge';

function stockTone(qty: number): BadgeTone {
  if (qty === 0) return 'danger';
  if (qty <= 5) return 'warning';
  return 'success';
}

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
  const medName = (id: string) => {
    const m = medOf(id);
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
      medName(s.medicineId).toLowerCase().includes(needle) ||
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

      {/* Add / edit form */}
      <Card className="p-4" >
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

      {/* Filter */}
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

      {items.length === 0 ? (
        <EmptyBox message={t('pharmacy.noStock')} />
      ) : (
        <div className="rounded-card border border-edge bg-surface overflow-x-auto shadow-card">
          <table className="w-full text-start border-collapse min-w-[640px]">
            <thead className="bg-surface-2 border-b border-edge">
              <tr>
                <th scope="col" className="py-3 px-4 text-start text-sm font-semibold text-ink-muted">
                  {t('pharmacy.medicine')}
                </th>
                <th scope="col" className="py-3 px-4 text-start text-sm font-semibold text-ink-muted">
                  {t('pharmacy.category')}
                </th>
                <th scope="col" className="py-3 px-4 text-start text-sm font-semibold text-ink-muted">
                  {t('pharmacy.price')}
                </th>
                <th scope="col" className="py-3 px-4 text-start text-sm font-semibold text-ink-muted">
                  {t('pharmacy.quantity')}
                </th>
                <th scope="col" className="py-3 px-4 text-start text-sm font-semibold text-ink-muted">
                  {t('pharmacy.status')}
                </th>
                <th scope="col" className="py-3 px-4 text-start text-sm font-semibold text-ink-muted">
                  {t('pharmacy.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edge">
              {visible.map((s) => {
                const m = medOf(s.medicineId);
                const tone = stockTone(s.quantity);
                const label =
                  s.quantity === 0
                    ? t('availability.outOfStock')
                    : tone === 'warning'
                      ? t('availability.lowStock')
                      : t('availability.inStock');
                return (
                  <tr key={s.id}>
                    <td className="py-3 px-4">
                      <span className="block text-sm font-medium text-ink">{medName(s.medicineId)}</span>
                      {m && (
                        <span className="block text-xs text-ink-muted" dir="rtl">
                          {m.nameAr}
                          {m.rxRequired ? ' · Rx' : ''}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm text-ink-muted">
                      {i18n.language === 'ar' ? m?.categoryAr ?? '—' : m?.categoryEn ?? '—'}
                    </td>
                    <td className="py-3 px-4 text-sm text-ink tabular-nums">{s.price.toFixed(2)}</td>
                    <td className="py-3 px-4 text-sm text-ink tabular-nums">{s.quantity}</td>
                    <td className="py-3 px-4">
                      <Badge tone={tone}>{label}</Badge>
                    </td>
                    <td className="py-3 px-4">
                      <span className="flex gap-3">
                        <button
                          onClick={() => onEdit(s)}
                          className="min-h-[44px] text-primary font-semibold text-sm hover:underline"
                        >
                          {t('common.edit')}
                        </button>
                        <button
                          onClick={() => onDelete(s.id)}
                          className="min-h-[44px] text-danger font-semibold text-sm hover:underline"
                        >
                          {t('common.delete')}
                        </button>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
