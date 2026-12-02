import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Minus, Plus, ClipboardList } from 'lucide-react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';

interface Props {
  open: boolean;
  onClose: () => void;
  medicineName: string;
  pharmacyName: string;
  unitPrice: number;
  availableQty: number;
  rxRequired?: boolean;
  /** Resolves with the chosen quantity on confirm (business rules stay in the service). */
  onConfirm: (quantity: number) => Promise<void>;
}

/** Patient-only reserve dialog: summary box, pill stepper, footer bar (reference layout). */
export function ReserveModal({
  open,
  onClose,
  medicineName,
  pharmacyName,
  unitPrice,
  availableQty,
  rxRequired = false,
  onConfirm,
}: Props) {
  const { t } = useTranslation();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <Modal
      open={open}
      title={t('availability.reserveTitle')}
      subtitle={t('availability.reserveHold')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" shape="md" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button onClick={confirm} disabled={busy || availableQty < 1}>
            {busy ? t('availability.reserving') : t('availability.confirmReserve')}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 text-sm">
        {/* Medicine + pharmacy summary */}
        <div className="rounded-md bg-surface-2 border border-edge p-4 flex flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-lg font-semibold text-ink">{medicineName}</h3>
              <p className="text-sm text-ink-muted">
                {t('availability.quantity')}: {availableQty}
              </p>
            </div>
            <span className="text-sm font-semibold text-ink tabular-nums">
              {unitPrice.toFixed(2)} {t('common.currency')}
            </span>
          </div>
          <div className="pt-2 border-t border-edge flex items-center gap-1.5 text-ink-muted">
            <span className="text-primary" aria-hidden="true">
              📍
            </span>
            <span>{pharmacyName}</span>
          </div>
        </div>

        {/* Rx notice */}
        {rxRequired && (
          <div
            role="note"
            className="rounded-md bg-notice-bg border border-rx/30 text-notice-text p-4 flex items-start gap-2"
          >
            <ClipboardList size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">{t('availability.rxRequired')}</p>
              <p className="text-sm mt-0.5">{t('availability.rxHint')}</p>
            </div>
          </div>
        )}

        {/* Quantity stepper */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="block font-semibold text-ink">{t('reservations.quantity')}</span>
            <span className="text-sm text-ink-muted">
              {t('availability.availableCount', { count: availableQty })}
            </span>
          </div>
          <div className="inline-flex items-center gap-2 p-1 rounded-full border border-edge bg-surface">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-2"
            >
              <Minus size={16} />
            </button>
            <span className="w-6 text-center font-semibold text-ink text-lg" aria-live="polite">
              {qty}
            </span>
            <button
              onClick={() => setQty((q) => Math.min(availableQty, q + 1))}
              aria-label="Increase quantity"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-2"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Total */}
        <div className="pt-3 border-t border-edge flex items-center justify-between">
          <span className="text-base text-ink-muted">{t('availability.totalDue')}</span>
          <span className="text-2xl font-semibold text-ink tabular-nums">
            {(unitPrice * qty).toFixed(2)} {t('common.currency')}
          </span>
        </div>

        {error && (
          <p className="text-danger font-medium" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
