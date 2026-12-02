import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../AuthContext';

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
      <h1 className="text-2xl font-bold mb-6">{t('auth.login')}</h1>
      <form onSubmit={onSubmit} className="space-y-4 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="email">{t('auth.email')}</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 focus:ring-2 focus:ring-green-500 outline-none"
            autoComplete="email"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="password">{t('auth.password')}</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 focus:ring-2 focus:ring-green-500 outline-none"
            autoComplete="current-password"
          />
        </div>
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full py-2.5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-60"
        >
          {busy ? t('common.loading') : t('auth.signIn')}
        </button>
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-green-600 dark:text-green-400 font-medium">
            {t('auth.signUp')}
          </Link>
        </p>
      </form>
    </div>
  );
}
