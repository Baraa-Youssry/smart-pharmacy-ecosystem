import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Store, LogOut } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { resetDemoData } from '../services/demoService';

/** App shell: teal demo banner, sticky header (logo + pill nav + controls). */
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
    `px-4 py-2 rounded-full text-sm font-semibold min-h-[40px] flex items-center whitespace-nowrap transition-colors ${
      isActive
        ? 'bg-primary-soft text-primary'
        : 'text-ink-muted hover:text-ink hover:bg-surface-2'
    }`;

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col">
      <Banner>
        <span>{t('common.demoBanner')}</span>
        <button
          onClick={onReset}
          className="ms-2 underline font-semibold hover:opacity-80"
        >
          {resetMsg ? t('common.resetDone') : t('common.resetDemo')}
        </button>
      </Banner>

      <header className="sticky top-0 z-30 border-b border-edge bg-surface">
        <div className="mx-auto max-w-7xl px-4 h-16 md:h-20 flex items-center justify-between gap-3">
          {/* Brand: teal square icon + two-line name */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-md"
          >
            <span className="w-9 md:w-10 h-9 md:h-10 rounded-md bg-primary flex items-center justify-center text-white">
              <Store size={20} aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight text-start">
              <span className="font-semibold text-ink text-base md:text-lg">
                {t('common.brandName')}
              </span>
              <span className="hidden sm:block text-xs text-ink-muted">
                {t('common.brandTagline')}
              </span>
            </span>
          </Link>

          {/* Primary nav — pill links (hidden on small screens; mobile uses compact header) */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-2 flex-1 justify-center">
            <NavLink to="/" end className={navCls}>
              {t('nav.search')}
            </NavLink>
            <NavLink to="/reservations" className={navCls}>
              {t('nav.myReservations')}
            </NavLink>
            <NavLink to="/pharmacy" className={navCls}>
              {t('nav.pharmacyPortal')}
            </NavLink>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher />
            <ThemeToggle />
            {user ? (
              <Button
                variant="secondary"
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
              >
                <LogOut size={16} aria-hidden="true" />
                <span className="hidden sm:inline">{t('auth.logout')}</span>
              </Button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex px-4 py-2 rounded-md text-sm font-semibold min-h-[40px] items-center border border-edge text-ink hover:bg-surface-2"
                >
                  {t('auth.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-md text-sm font-semibold min-h-[40px] inline-flex items-center bg-primary text-white dark:text-slate-900 hover:bg-primary-strong"
                >
                  {t('auth.register')}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
