import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Store, Shield, Mail, Lock } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { ThemeToggle } from '../../../components/ThemeToggle';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';

/**
 * Sign-in form with minimal auth header (logo + theme only), centered card,
 * and demo notice inside the card. Role tabs from the reference are decorative
 * there — real login stays email/password only.
 */
export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError(t('validation.required'));
      return;
    }
    setBusy(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'pharmacy' ? '/pharmacy' : '/');
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t('errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Minimal auth header: brand + theme only */}
      <header className="h-16 md:h-20 border-b border-edge bg-surface">
        <div className="mx-auto max-w-7xl px-4 h-full flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="w-9 md:w-10 h-9 md:h-10 rounded-md bg-primary flex items-center justify-center text-white">
              <Store size={20} aria-hidden="true" />
            </span>
            <span className="font-semibold text-ink text-base md:text-lg">
              {t('common.brandName')}
            </span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-6 sm:p-8 flex flex-col gap-5">
          <div className="text-center flex flex-col gap-1">
            <h1 className="text-2xl font-semibold text-ink">{t('auth.welcomeBack')}</h1>
            <p className="text-sm text-ink-muted">{t('auth.loginSubtitle')}</p>
          </div>

          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <Input
              id="email"
              type="email"
              label={t('auth.email')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <Input
              id="password"
              type="password"
              label={t('auth.password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            {/* Demo notice inside the card (reference) */}
            <div className="rounded-md bg-surface-2 border border-edge px-3 py-2.5 flex items-center gap-2 text-sm text-ink-muted">
              <Shield size={16} className="text-primary shrink-0" aria-hidden="true" />
              <span>{t('auth.demoNotice')}</span>
            </div>

            {error && (
              <p className="text-sm text-danger font-medium" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" disabled={busy} className="w-full min-h-[48px]">
              <Mail size={16} aria-hidden="true" />
              {busy ? t('common.loading') : t('auth.signIn')}
            </Button>
          </form>

          <p className="text-sm text-ink-muted text-center">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              {t('auth.signUp')}
            </Link>
          </p>

          {/* Demo accounts (functional requirement) */}
          <div className="rounded-md border border-edge p-3 text-xs text-ink-muted space-y-0.5">
            <p className="font-semibold text-ink text-sm flex items-center gap-1.5 mb-1">
              <Lock size={14} aria-hidden="true" />
              {t('auth.demoAccounts')}
            </p>
            <p dir="ltr">patient@demo.com · Demo1234!</p>
            <p dir="ltr">pharmacy@demo.com · Demo1234!</p>
          </div>
        </Card>
      </main>
    </div>
  );
}
