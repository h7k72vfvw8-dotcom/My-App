import { useState } from 'react';
import { Menu, Share2, X } from 'lucide-react';
import type { AppPage } from '../types';

interface HeaderProps {
  activePage: AppPage;
  onSelectPage: (page: AppPage) => void;
  onOpenShare: () => void;
}

const NAV_ITEMS: { id: AppPage; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'subject', label: 'مبادئ التسويق' },
  { id: 'profile', label: 'ملفي' },
  { id: 'about', label: 'عن المنصة' },
];

function BrandMark() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="h-9 w-9 shrink-0"
      aria-hidden="true"
      fill="none"
    >
      <rect width="36" height="36" rx="10" fill="#0d623f" />
      <path
        d="M18 8.5L26 13V23L18 27.5L10 23V13L18 8.5Z"
        stroke="#e7cb88"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M13 18.2L16.3 21.5L23.2 14.5"
        stroke="#faf9f5"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Header({ activePage, onSelectPage, onOpenShare }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: AppPage) => {
    onSelectPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-brand-100 bg-sand-50/95 backdrop-blur-sm dark:border-brand-900/70 dark:bg-forest-950/95">
      <div className="mx-auto flex h-17 max-w-5xl items-center justify-between gap-8 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-brand-700 transition-colors hover:bg-brand-50 md:hidden dark:text-brand-200 dark:hover:bg-forest-850"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <BrandMark />
            <span className="font-display text-lg font-bold tracking-tight text-brand-700 dark:text-brand-100">
              مراجعة قطامية
            </span>
          </button>
        </div>

        <nav className="hidden items-center gap-1 md:flex" aria-label="التنقل الرئيسي">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
                  isActive
                    ? 'bg-brand-600 text-white'
                    : 'text-ink/80 hover:bg-brand-50 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-forest-850 dark:hover:text-brand-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenShare}
          className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-brand-200 bg-white px-3.5 text-sm font-bold text-brand-700 transition-colors hover:bg-brand-50 dark:border-brand-800 dark:bg-forest-900 dark:text-brand-100 dark:hover:bg-forest-850"
        >
          <Share2 className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">شارك المنصة</span>
        </button>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="border-t border-brand-100 bg-sand-50 px-4 py-3 md:hidden dark:border-brand-900/60 dark:bg-forest-950"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex min-h-11 items-center rounded-xl px-4 text-right text-sm font-bold transition-colors ${
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'text-ink/85 hover:bg-brand-50 dark:text-slate-200 dark:hover:bg-forest-850'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
