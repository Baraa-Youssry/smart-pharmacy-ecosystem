import { useTranslation } from 'react-i18next';
import { Search, MapPin, ClipboardCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** 3-step "How it works" strip card (reference home). */
export function HowItWorks() {
  const { t } = useTranslation();
  const steps: Array<{ icon: LucideIcon; title: string; desc: string }> = [
    { icon: Search, title: t('home.step1'), desc: t('home.step1d') },
    { icon: MapPin, title: t('home.step2'), desc: t('home.step2d') },
    { icon: ClipboardCheck, title: t('home.step3'), desc: t('home.step3d') },
  ];

  return (
    <section className="pb-10">
      <div className="p-6 sm:p-8 rounded-card bg-surface border border-edge shadow-card">
        <h2 className="text-2xl font-semibold text-ink mb-5">{t('home.howTitle')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary-soft flex items-center justify-center text-primary shrink-0">
                <Icon size={24} aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ink mb-1">{title}</h3>
                <p className="text-sm text-ink-muted">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
