import { BarChart3, Moon, Sun, CalendarRange } from 'lucide-react';


const NAV_ITEMS = [
  { id: 'overview', label: 'Ringkasan' },
  { id: 'trend', label: 'Tren & Fit' },
  { id: 'area', label: 'Area & Bayar' },
  { id: 'categories', label: 'Kategori' },
  { id: 'calendar', label: 'Kalender' },
  { id: 'geospatial', label: 'Peta Brasil' },
  { id: 'reviews', label: 'WordCloud' },
  // { id: 'methodology', label: 'Metodologi' },
];

export function TopNav({ periodMode, onPeriodChange, isDark, onToggleTheme }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/92 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#0B1120]/92">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <a href="#overview" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white dark:bg-teal-600">
              <BarChart3 className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-[-0.01em] text-slate-900 dark:text-slate-50">
                Olist Brasil
              </span>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Visualisasi Data UAS
              </span>
            </div>
          </a>

          <nav
            aria-label="Navigasi bagian dashboard"
            className="hidden xl:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Filter periode data"
              className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => onPeriodChange('clean')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  periodMode === 'clean'
                    ? 'bg-white text-teal-800 shadow-xs dark:bg-slate-800 dark:text-teal-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
                title="20 bulan penuh (Jan 2017 – Agu 2018)"
              >
                <CalendarRange className="h-3.5 w-3.5 hidden sm:inline" />
                <span>2017–2018</span>
              </button>
              <button
                type="button"
                onClick={() => onPeriodChange('raw')}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  periodMode === 'raw'
                    ? 'bg-white text-amber-800 shadow-xs dark:bg-slate-800 dark:text-amber-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
                title="Seluruh rentang mentah (Sep 2016 – Okt 2018)"
              >
                Mentah (2016–18)
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Compact mobile/tablet horizontal section nav */}
        <div className="flex xl:hidden items-center gap-1.5 overflow-x-auto pb-2.5 pt-0.5 no-scrollbar">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
