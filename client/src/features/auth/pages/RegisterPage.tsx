import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../AuthContext';
import type { Role } from '../../../mock/types';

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

  const inputCls =
    'w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 focus:ring-2 focus:ring-green-500 outline-none';

  return (
    <div className="max-w-sm mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-2">{t('auth.register')}</h1>
      {/* Demo warning — required by the spec. */}
      <p className="text-sm text-amber-700 dark:text-amber-400 mb-4" role="note">
        ⚠ {t('auth.demoNotice')}
      </p>
      <form onSubmit={onSubmit} className="space-y-4 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="name">{t('auth.fullName')}</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoComplete="name" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="email">{t('auth.email')}</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} autoComplete="email" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="password">{t('auth.password')}</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} autoComplete="new-password" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="confirm">{t('auth.password')} (confirm)</label>
          <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} autoComplete="new-password" />
        </div>
        <fieldset>
          <legend className="block text-sm font-medium mb-1">{t('auth.role')}</legend>
          <div className="flex gap-4">
            {(['patient', 'pharmacy'] as Role[]).map((r) => (
              <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value={r}
                  checked={role === r}
                  onChange={() => setRole(r)}
                  className="accent-green-600"
                />
                {t(`auth.${r}`)}
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p className="text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full py-2.5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-60"
        >
          {busy ? t('common.loading') : t('auth.signUp')}
        </button>
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="text-green-600 dark:text-green-400 font-medium">
            {t('auth.signIn')}
          </Link>
        </p>
      </form>
    </div>
  );
}
