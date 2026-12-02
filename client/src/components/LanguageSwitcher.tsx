import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Check } from 'lucide-react';

// Dropdown opens/closes on click; closes when clicking outside.
export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const languages = [
    { code: 'ar', nativeLabel: 'العربية' },
    { code: 'en', nativeLabel: 'English' },
  ];

  const current = languages.find((l) => l.code === i18n.language) ?? languages[0];

  return (
    <div className="relative" ref={rootRef} role="group" aria-label={t('common.language')}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="h-10 flex items-center gap-1.5 px-3 rounded-md border border-edge bg-surface text-sm font-medium text-ink hover:bg-surface-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="text-base" aria-hidden="true">
          {current.code === 'ar' ? '🇸🇦' : '🇬🇧'}
        </span>
        <span className="hidden sm:block">{current.nativeLabel}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {open && (
        <ul
          className="absolute end-0 mt-2 w-40 rounded-md border border-edge bg-surface shadow-card py-1 z-50"
          role="listbox"
        >
          {languages.map((lang) => (
            <li key={lang.code} role="option" aria-selected={lang.code === i18n.language}>
              <button
                onClick={() => {
                  i18n.changeLanguage(lang.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-4 py-3 min-h-[44px] text-sm transition-colors ${
                  lang.code === i18n.language
                    ? 'text-primary font-semibold bg-primary-soft'
                    : 'text-ink hover:bg-surface-2'
                }`}
              >
                <span className="text-base" aria-hidden="true">
                  {lang.code === 'ar' ? '🇸🇦' : '🇬🇧'}
                </span>
                <span>{lang.nativeLabel}</span>
                {lang.code === i18n.language && (
                  <Check size={16} className="ms-auto" aria-hidden="true" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
