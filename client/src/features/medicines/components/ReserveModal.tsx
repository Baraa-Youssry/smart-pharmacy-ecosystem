import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Minus, Plus } from 'lucide-react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';

interface Props {
  open: boolean;
  onClose: () => void;
  medicineName: string;
  pharmacyName: string;
  unitPrice: number;
  availableQty: number;
  /** Resolves with the chosen quantity on confirm (business rules stay in the service). */
  onConfirm: (quantity: number) => Promise<void>;
}

/** Patient-only reserve dialog: qty stepper + price snapshot preview. */
export function ReserveModal({
  open,
  onClose,
  medicineName,
  pharmacyName,
  unitPrice,
  availableQty,
  onConfirm,
}: Props) {
  const { t } = useTranslation();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset each time the modal opens.
  useEffect(() => {
    if (open) {
      setQty(1);
      setError(null);
      setBusy(false);
    }
  }, [open]);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm(qty);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t('availability.reserveError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} title={t('availability.reserve')} onClose={onClose}>
      <div className="space-y-4 text-sm">
        <div className="rounded-xl bg-surface-2 border border-edge p-3 space-y-1">
          <p className="font-semibold text-ink">{medicineName}</p>
          <p className="text-ink-muted">{pharmacyName}</p>
          <p className="text-primary font-bold">
            {unitPrice} {t('common.currency')}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-ink-muted">{t('reservations.quantity')}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-11 h-11 rounded-xl border border-edge flex items-center justify-center hover:border-primary"
            >
              <Minus size={16} />
            </button>
            <span className="w-10 text-center font-bold text-ink text-base" aria-live="polite">
              {qty}
            </span>
            <button
              onClick={() => setQty((q) => Math.min(availableQty, q + 1))}
              aria-label="Increase quantity"
              className="w-11 h-11 rounded-xl border border-edge flex items-center justify-center hover:border-primary"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-edge pt-3">
          <span className="text-ink-muted">{t('reservations.total')}</span>
          <span className="font-bold text-ink text-base">
            {(unitPrice * qty).toFixed(2)} {t('common.currency')}
          </span>
        </div>

        <p className="text-xs text-ink-muted">
          {t('availability.quantity')}: {availableQty}
        </p>

        {error && (
          <p className="text-danger font-medium" role="alert">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            {t('common.cancel')}
          </Button>
          <Button onClick={confirm} disabled={busy || availableQty < 1} className="flex-1">
            {busy ? t('availability.reserving') : t('common.confirm')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
