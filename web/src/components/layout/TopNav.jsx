import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart3, Moon, Sun, CalendarRange, ChevronDown } from 'lucide-react';

import { SegmentedControl } from '../common/SegmentedControl';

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

const PERIOD_OPTIONS = [
  {
    key: 'clean',
    label: '2017–2018',
    icon: CalendarRange,
    title: '20 bulan penuh (Jan 2017 – Agu 2018)',
    activeTextClass: 'text-[#0071E3] dark:text-[#0A84FF]',
  },
  {
    key: 'raw',
    label: 'Mentah (2016–18)',
    title: 'Seluruh rentang mentah (Sep 2016 – Okt 2018)',
    activeTextClass: 'text-[#B45309] dark:text-[#FF9F0A]',
  },
];

const NAV_SPRING = { type: 'spring', bounce: 0, duration: 0.36 };

export function TopNav({ periodMode, onPeriodChange, isDark, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('overview');

  // Context-aware elevation: softer when at top, subtle separation when content scrolls underneath
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Wayfinding (Rule #16): highlight active section automatically as user scrolls
  useEffect(() => {
    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -62% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 apple-chrome ${
        scrolled
          ? 'shadow-[0_1px_0_rgba(0,0,0,0.06),0_10px_30px_-18px_rgba(0,0,0,0.16)] dark:shadow-[0_1px_0_rgba(255,255,255,0.08),0_14px_32px_-18px_rgba(0,0,0,0.75)]'
          : 'shadow-[0_1px_0_rgba(0,0,0,0.03)] dark:shadow-[0_1px_0_rgba(255,255,255,0.05)]'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <a
            href="#overview"
            onClick={() => setActiveId('overview')}
            className="flex items-center gap-2.5 shrink-0 apple-press rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
          >
            <span className="hidden sm:flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#0071E3] text-white shadow-[0_2px_8px_rgba(0,113,227,0.32)] dark:bg-[#0A84FF]">
              <BarChart3 className="h-[18px] w-[18px]" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-[-0.018em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                Olist Brasil
              </span>
              <span className="block text-[11px] font-medium apple-micro text-[#6E6E73] dark:text-[#98989D]">
                Kelompok COD 
              </span>
            </div>
          </a>

          <nav
            aria-label="Navigasi bagian dashboard"
            className="hidden xl:flex items-center gap-0.5 rounded-full p-1 bg-black/[0.04] dark:bg-white/[0.06]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActiveId(item.id)}
                  className={`relative rounded-full px-3 py-1.5 text-xs font-semibold apple-press ${
                    isActive
                      ? 'text-[#1D1D1F] dark:text-white'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="topnav-active"
                      transition={NAV_SPRING}
                      className="absolute inset-0 rounded-full bg-white dark:bg-[#2C2C2E] shadow-[0_1px_3px_rgba(0,0,0,0.1)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {/* Mobile (< sm): Apple-styled select dropdown with custom chevron arrow */}
            <div className="relative inline-flex items-center sm:hidden">
              <CalendarRange
                aria-hidden="true"
                className={`pointer-events-none absolute left-2.5 h-3.5 w-3.5 ${
                  periodMode === 'clean'
                    ? 'text-[#0071E3] dark:text-[#0A84FF]'
                    : 'text-[#B45309] dark:text-[#FF9F0A]'
                }`}
              />
              <select
                aria-label="Filter periode data"
                value={periodMode}
                onChange={(e) => onPeriodChange(e.target.value)}
                className={`appearance-none rounded-full pl-8 pr-7 py-1.5 text-xs font-semibold bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.12] shadow-[0_1px_3px_rgba(0,0,0,0.08)] cursor-pointer apple-press focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                  periodMode === 'clean'
                    ? 'text-[#0071E3] dark:text-[#0A84FF]'
                    : 'text-[#B45309] dark:text-[#FF9F0A]'
                }`}
              >
                {PERIOD_OPTIONS.map((opt) => (
                  <option
                    key={opt.key}
                    value={opt.key}
                    className="bg-white text-[#1D1D1F] dark:bg-[#1C1C1E] dark:text-[#F5F5F7]"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#6E6E73] dark:text-[#98989D]"
              />
            </div>

            {/* Tablet & Desktop (sm+): Apple interruptible spring segmented control */}
            <div className="hidden sm:inline-flex">
              <SegmentedControl
                options={PERIOD_OPTIONS}
                value={periodMode}
                onChange={onPeriodChange}
                layoutId="global-period-mode"
                ariaLabel="Filter periode data"
                rounded="full"
                size="xs"
              />
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.05] text-[#1D1D1F] hover:bg-black/[0.09] dark:bg-white/[0.09] dark:text-[#F5F5F7] dark:hover:bg-white/[0.15] cursor-pointer apple-press overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isDark ? 'sun' : 'moon'}
                  initial={{ opacity: 0, rotate: -35, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 35, scale: 0.7 }}
                  transition={{ type: 'spring', bounce: 0, duration: 0.24 }}
                  className="flex items-center justify-center"
                >
                  {isDark ? <Sun className="h-4 w-4 text-[#FF9F0A]" /> : <Moon className="h-4 w-4" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Compact mobile/tablet horizontal section nav */}
        <div className="flex xl:hidden items-center gap-1.5 overflow-x-auto pb-2.5 pt-0.5 no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveId(item.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold apple-press ${
                  isActive
                    ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F]'
                    : 'bg-black/[0.045] text-[#6E6E73] hover:text-[#1D1D1F] dark:bg-white/[0.07] dark:text-[#98989D] dark:hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </div>

      {/* Subtle scroll-edge gradient mist instead of a heavy divider (Rule #12) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 -bottom-4 h-4 bg-gradient-to-b from-[#F5F5F7]/70 to-transparent dark:from-black/50 transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </header>
  );
}
