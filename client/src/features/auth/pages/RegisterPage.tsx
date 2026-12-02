import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../AuthContext';
import type { Role } from '../../../mock/types';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';

/** Sign-up form (patient / pharmacy roles, demo warning required). */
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
    <div className="max-w-sm mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
        <UserPlus size={24} className="text-primary" aria-hidden="true" />
        {t('auth.register')}
      </h1>
      {/* Demo warning — required by the spec. */}
      <p className="text-sm text-notice-text mb-4" role="note">
        ⚠ {t('auth.demoNotice')}
      </p>
      <Card className="p-6">
        <form onSubmit={onSubmit} className="space-y-4">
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

          <fieldset>
            <legend className="text-sm font-medium text-ink mb-2">{t('auth.role')}</legend>
            <div className="flex gap-4">
              {(['patient', 'pharmacy'] as Role[]).map((r) => (
                <label
                  key={r}
                  className="flex items-center gap-2 text-sm cursor-pointer min-h-[44px]"
                >
                  <input
                    type="radio"
                    name="role"
                    value={r}
                    checked={role === r}
                    onChange={() => setRole(r)}
                    className="accent-primary w-4 h-4"
                  />
                  {t(`auth.${r}`)}
                </label>
              ))}
            </div>
          </fieldset>

          {error && (
            <p className="text-sm text-danger font-medium" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? t('common.loading') : t('auth.signUp')}
          </Button>
          <p className="text-sm text-ink-muted text-center">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              {t('auth.signIn')}
            </Link>
          </p>
        </form>
      </Card>
    </div>
  );
}
