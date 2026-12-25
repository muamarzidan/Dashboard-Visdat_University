import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { RefreshCw, AlertCircle } from 'lucide-react';

import { loadDashboardData } from './services/dataLoader';
import { useTheme } from './hooks/useTheme';
import { TopNav } from './components/layout/TopNav';
import { Footer } from './components/layout/Footer';
import { OverviewSection } from './components/sections/OverviewSection';
import { TrendAnalysisSection } from './components/sections/TrendAnalysisSection';
import { AreaPaymentSection } from './components/sections/AreaPaymentSection';
import { CategoryDirectLabelSection } from './components/sections/CategoryDirectLabelSection';
import { CalendarSeasonalSection } from './components/sections/CalendarSeasonalSection';
import { GeospatialBrazilSection } from './components/sections/GeospatialBrazilSection';
import { ReviewWordCloudSection } from './components/sections/ReviewWordCloudSection';
// import { MethodologySection } from './components/sections/MethodologySection';

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const [periodMode, setPeriodMode] = useState('clean');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await loadDashboardData();
      setData(payload);
    } catch (err) {
      setError(err?.message || 'Terjadi kesalahan saat memuat file data JSON.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#1D1D1F] dark:bg-[#000000] dark:text-[#F5F5F7]">
        <TopNav
          periodMode={periodMode}
          onPeriodChange={setPeriodMode}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-9 sm:px-6 lg:px-8 space-y-14">
          {loading && (
            <div className="space-y-6 animate-pulse" aria-busy="true">
              <div className="h-10 w-2/3 rounded-2xl bg-black/[0.06] dark:bg-white/[0.08]" />
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-28 rounded-[20px] bg-black/[0.06] dark:bg-white/[0.08]" />
                ))}
              </div>
              <div className="h-96 rounded-[22px] bg-black/[0.06] dark:bg-white/[0.08]" />
            </div>
          )}

          {!loading && error && (
            <div className="apple-surface rounded-[22px] p-6 border-[#FF3B30]/30 space-y-3">
              <div className="flex items-center gap-2 font-bold text-[#D70015] dark:text-[#FF453A]">
                <AlertCircle className="h-5 w-5" />
                <span>Gagal Memuat Data Dashboard</span>
              </div>
              <p className="text-sm text-[#1D1D1F] dark:text-[#F5F5F7]">{error}</p>
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                Pastikan file JSON kontrak berada di <code>web/public/data/</code>.
              </p>
              <button
                type="button"
                onClick={fetchAll}
                className="inline-flex items-center gap-2 rounded-full bg-[#0071E3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0077ED] cursor-pointer apple-press"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Coba Muat Ulang
              </button>
            </div>
          )}

          {!loading && !error && data && (
            <>
              <OverviewSection summary={data.summary} periodMode={periodMode} />
              <TrendAnalysisSection
                timeSeries={data.timeSeries}
                periodMode={periodMode}
                isDark={isDark}
              />
              <AreaPaymentSection
                timeSeries={data.timeSeries}
                periodMode={periodMode}
                isDark={isDark}
              />
              <CategoryDirectLabelSection
                categories={data.categories}
                periodMode={periodMode}
                isDark={isDark}
              />
              <CalendarSeasonalSection calendar={data.calendar} isDark={isDark} />
              <GeospatialBrazilSection
                geospatial={data.geospatial}
                brazilGeo={data.brazilGeo}
                isDark={isDark}
              />
              <ReviewWordCloudSection reviews={data.reviews} isDark={isDark} />
              {/* <MethodologySection summary={data.summary} /> */}
            </>
          )}
        </main>

        <Footer meta={data?.summary?.meta} />
      </div>
    </MotionConfig>
  );
}
