import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../features/auth/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { resetDemoData } from '../services/demoService';

/**
 * App shell: header (nav + language + theme + logout),
 * a visible "Demo data" banner, and the page content via <Outlet />.
 */
export function Layout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [resetMsg, setResetMsg] = useState(false);

  const onReset = async () => {
    await resetDemoData();
    setResetMsg(true);
    setTimeout(() => navigate(0), 600); // reload to reseed + clear session
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Demo banner — always visible so nobody mistakes data for real. */}
      <div className="bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-100 text-center text-xs sm:text-sm py-1.5 px-3">
        {t('common.demoBanner')}
        <button
          onClick={onReset}
          className="mx-2 underline font-medium hover:text-amber-700 dark:hover:text-amber-300"
        >
          {resetMsg ? t('common.resetDone') : t('common.resetDemo')}
        </button>
      </div>

      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
        <div className="mx-auto max-w-6xl px-4 h-14 flex items-center gap-4">
          <Link to="/" className="font-bold text-green-600 dark:text-green-400 shrink-0">
            {t('common.appName')}
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2 text-sm flex-1 min-w-0 overflow-x-auto">
            {user?.role === 'patient' && (
              <NavLink
                to="/reservations"
                className={({ isActive }) =>
                  `px-2 py-1 rounded ${isActive ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`
                }
              >
                {t('reservations.title')}
              </NavLink>
            )}
            {user?.role === 'pharmacy' && (
              <NavLink
                to="/pharmacy"
                className={({ isActive }) =>
                  `px-2 py-1 rounded ${isActive ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`
                }
              >
                {t('pharmacy.dashboard')}
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher />
            <ThemeToggle />
            {user ? (
              <button
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
                className="px-3 py-1.5 rounded-lg text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                {t('auth.logout')}
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  {t('auth.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 rounded-lg text-sm bg-green-600 text-white hover:bg-green-700"
                >
                  {t('auth.register')}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
