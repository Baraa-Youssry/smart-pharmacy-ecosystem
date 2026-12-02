import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Pill, LogOut } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { resetDemoData } from '../services/demoService';

/** App shell: demo banner, header (brand + nav + controls), page via <Outlet />. */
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

  const navCls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-xl text-sm font-medium min-h-[40px] flex items-center ${
      isActive
        ? 'bg-primary-soft text-primary'
        : 'text-ink-muted hover:text-ink hover:bg-surface-2'
    }`;

  return (
    <div className="min-h-screen bg-bg text-ink">
      <Banner>
        <span>{t('common.demoBanner')}</span>
        <button
          onClick={onReset}
          className="mx-2 underline font-semibold hover:opacity-80"
        >
          {resetMsg ? t('common.resetDone') : t('common.resetDemo')}
        </button>
      </Banner>

      <header className="border-b border-edge bg-surface">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-primary shrink-0">
            <Pill size={22} aria-hidden="true" />
            <span className="hidden sm:block">{t('common.appName')}</span>
            <span className="sm:hidden">SPE</span>
          </Link>

          <nav className="flex items-center gap-1 flex-1 min-w-0 overflow-x-auto">
            {user?.role === 'patient' && (
              <NavLink to="/reservations" className={navCls}>
                {t('reservations.title')}
              </NavLink>
            )}
            {user?.role === 'pharmacy' && (
              <NavLink to="/pharmacy" className={navCls}>
                {t('pharmacy.dashboard')}
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher />
            <ThemeToggle />
            {user ? (
              <Button variant="secondary" onClick={async () => { await logout(); navigate('/login'); }}>
                <LogOut size={16} aria-hidden="true" />
                <span className="hidden sm:inline">{t('auth.logout')}</span>
              </Button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 rounded-xl text-sm font-medium min-h-[44px] flex items-center text-ink-muted hover:text-ink hover:bg-surface-2"
                >
                  {t('auth.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold min-h-[44px] flex items-center bg-primary text-white dark:text-slate-900 hover:bg-primary-strong"
                >
                  {t('auth.register')}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
