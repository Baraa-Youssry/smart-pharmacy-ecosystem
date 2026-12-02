import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPinOff } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

/** 404 — unknown routes land here (replaces the silent redirect home). */
export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="flex justify-center py-16">
      <Card className="max-w-md w-full p-10 text-center flex flex-col items-center gap-4">
        <span className="w-16 h-16 rounded-full bg-primary-soft text-primary flex items-center justify-center">
          <MapPinOff size={32} aria-hidden="true" />
        </span>
        <div>
          <p className="text-4xl font-bold text-ink tabular-nums">404</p>
          <h1 className="text-xl font-semibold text-ink mt-1">{t('notFound.title')}</h1>
          <p className="text-sm text-ink-muted mt-2">{t('notFound.hint')}</p>
        </div>
        <Link to="/">
          <Button>{t('notFound.backHome')}</Button>
        </Link>
      </Card>
    </div>
  );
}
