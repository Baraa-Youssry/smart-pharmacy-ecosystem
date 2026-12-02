import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { PackagePlus } from 'lucide-react';
import type { Medicine, StockItem } from '../../../mock/types';
import { getMyStock, addStock, updateStock, deleteStock } from '../../../services/stockService';
import { searchMedicines } from '../../../services/medicineService';
import { useAuth } from '../../auth/AuthContext';
import { Loading, ErrorBox, EmptyBox } from '../../../components/States';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Table, TableRow, TableCell } from '../../../components/ui/Table';
import { StatCard } from '../../../components/ui/StatCard';
import { Boxes, PackageCheck, AlertTriangle } from 'lucide-react';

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

  const totalUnits = items.reduce((sum, s) => sum + s.quantity, 0);
  const lowStock = items.filter((s) => s.quantity <= 5).length;

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard icon={Boxes} label={t('pharmacy.statSkus')} value={items.length} />
        <StatCard icon={PackageCheck} label={t('pharmacy.statUnits')} value={totalUnits} />
        <StatCard
          icon={AlertTriangle}
          label={t('pharmacy.statLow')}
          value={lowStock}
          hint={t('pharmacy.statLowHint')}
        />
      </div>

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
        <h2 className="font-semibold text-ink mb-3 flex items-center gap-2">
          <PackagePlus size={18} className="text-primary" aria-hidden="true" />
          {editingId ? t('pharmacy.update') : t('pharmacy.addStock')}
        </h2>
        <form onSubmit={onSubmit} className="flex flex-wrap gap-3 items-end">
          <label className="text-sm">
            <span className="block mb-1.5 text-ink-muted">{t('pharmacy.medicine')}</span>
            <select
              value={medId}
              onChange={(e) => setMedId(e.target.value)}
              disabled={!!editingId}
              className="min-h-[44px] rounded-xl border border-edge bg-surface px-3 text-sm text-ink focus:ring-2 focus:ring-primary disabled:opacity-60"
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
      </Card>

      {items.length === 0 ? (
        <EmptyBox message={t('pharmacy.noStock')} />
      ) : (
        <Table
          ariaLabel={t('pharmacy.myStock')}
          headers={[
            t('pharmacy.medicine'),
            t('pharmacy.price'),
            t('pharmacy.quantity'),
            t('pharmacy.actions'),
          ]}
        >
          {items.map((s) => (
            <TableRow key={s.id}>
              <TableCell className="font-medium">{medName(s.medicineId)}</TableCell>
              <TableCell>{s.price}</TableCell>
              <TableCell>{s.quantity}</TableCell>
              <TableCell>
                <span className="flex gap-3">
                  <button
                    onClick={() => onEdit(s)}
                    className="min-h-[44px] text-primary font-semibold hover:underline"
                  >
                    {t('common.edit')}
                  </button>
                  <button
                    onClick={() => onDelete(s.id)}
                    className="min-h-[44px] text-danger font-semibold hover:underline"
                  >
                    {t('common.delete')}
                  </button>
                </span>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}
    </section>
  );
}
