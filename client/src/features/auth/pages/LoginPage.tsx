import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogIn } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';

/** Sign-in form (demo accounts listed below the form). */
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
      // Services throw i18n keys like "auth.invalidCredentials".
      setError(err instanceof Error ? t(err.message) : t('errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <LogIn size={24} className="text-primary" aria-hidden="true" />
        {t('auth.login')}
      </h1>
      <Card className="p-6">
        <form onSubmit={onSubmit} className="space-y-4">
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
          {error && (
            <p className="text-sm text-danger font-medium" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? t('common.loading') : t('auth.signIn')}
          </Button>
          <p className="text-sm text-ink-muted text-center">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              {t('auth.signUp')}
            </Link>
          </p>
        </form>
      </Card>

      <Card className="mt-4 p-4 text-xs text-ink-muted space-y-1">
        <p className="font-semibold text-ink text-sm">{t('auth.demoAccounts')}</p>
        <p dir="ltr">patient@demo.com · Demo1234!</p>
        <p dir="ltr">pharmacy@demo.com · Demo1234!</p>
      </Card>
    </div>
  );
}
