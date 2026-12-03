import { useTranslation } from 'react-i18next';
import type { Medicine, StockItem } from '../../../mock/types';
import { Badge, type BadgeTone } from '../../../components/ui/Badge';
import { EmptyBox } from '../../../components/States';

export function stockTone(qty: number): BadgeTone {
  if (qty === 0) return 'danger';
  if (qty <= 5) return 'warning';
  return 'success';
}

interface Props {
  items: StockItem[];
  medicines: Medicine[];
  language: string;
  onEdit: (item: StockItem) => void;
  onDelete: (id: string) => void;
}

/** Stock table: Medicine / Category / Price / Qty / Status / Actions (reference columns). */
export function StockTable({ items, medicines, language, onEdit, onDelete }: Props) {
  const { t } = useTranslation();

  const medOf = (id: string) => medicines.find((x) => x.id === id);
  const medName = (id: string) => {
    const m = medOf(id);
    if (!m) return `#${id}`;
    return language === 'ar' ? m.nameAr : m.nameEn;
  };

  if (items.length === 0) return <EmptyBox message={t('pharmacy.noStock')} />;

  const headers = [
    t('pharmacy.medicine'),
    t('pharmacy.category'),
    t('pharmacy.price'),
    t('pharmacy.quantity'),
    t('pharmacy.status'),
    t('pharmacy.actions'),
  ];

  return (
    <div className="rounded-card border border-edge bg-surface overflow-x-auto shadow-card">
      <table className="w-full text-start border-collapse min-w-[640px]">
        <thead className="bg-surface-2 border-b border-edge">
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                scope="col"
                className="py-3 px-4 text-start text-sm font-semibold text-ink-muted"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-edge">
          {items.map((s) => {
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
                  {language === 'ar' ? m?.categoryAr ?? '—' : m?.categoryEn ?? '—'}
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
  );
}
