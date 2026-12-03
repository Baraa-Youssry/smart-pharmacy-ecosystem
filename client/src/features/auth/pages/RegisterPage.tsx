import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Store, Shield, UserPlus } from 'lucide-react';
import { useAuth } from '../AuthContext';
import type { Role } from '../../../mock/types';
import { ThemeToggle } from '../../../components/ThemeToggle';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';

/** Sign-up form: minimal auth header, centered card, segmented role control. */
export function RegisterPage() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState<Role>('patient');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name || !email || !password) {
      setError(t('validation.required'));
      return;
    }
    if (password.length < 6) {
      setError(t('validation.minLength', { min: 6 }));
      return;
    }
    if (password !== confirm) {
      setError(t('validation.passwordMatch'));
      return;
    }
    setBusy(true);
    try {
      const user = await register(name, email, password, role);
      navigate(user.role === 'pharmacy' ? '/pharmacy' : '/');
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t('errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg">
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
            <h1 className="text-2xl font-semibold text-ink">{t('auth.createAccount')}</h1>
            <p className="text-sm text-ink-muted">{t('auth.registerSubtitle')}</p>
          </div>

          {/* Segmented role control (functional here — determines dashboard) */}
          <div
            role="tablist"
            aria-label={t('auth.role')}
            className="grid grid-cols-2 p-1 rounded-md bg-surface-2 border border-edge"
          >
            {(['patient', 'pharmacy'] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                role="tab"
                aria-selected={role === r}
                onClick={() => setRole(r)}
                className={`min-h-[40px] rounded-sm text-sm font-semibold transition-colors ${
                  role === r
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t(`auth.${r}`)}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <Input
              id="name"
              label={t('auth.fullName')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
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
              autoComplete="new-password"
              required
            />
            <Input
              id="confirm"
              type="password"
              label={`${t('auth.password')} (confirm)`}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />

            <div className="rounded-md bg-notice-bg border border-edge px-3 py-2.5 flex items-start gap-2 text-sm text-notice-text">
              <Shield size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t('auth.demoNotice')}</span>
            </div>

            {error && (
              <p className="text-sm text-danger font-medium" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" disabled={busy} className="w-full min-h-[48px]">
              <UserPlus size={16} aria-hidden="true" />
              {busy ? t('common.loading') : t('auth.signUp')}
            </Button>
          </form>

          <p className="text-sm text-ink-muted text-center">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              {t('auth.signIn')}
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
}
