import { useEffect, useMemo, useState } from 'react';
import * as echarts from 'echarts';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw } from 'lucide-react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
import { SegmentedControl } from '../common/SegmentedControl';
import { FluidTimelineScrubber } from '../common/FluidTimelineScrubber';
import { baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatBRL, formatDecimal, formatInt, formatMonthID } from '../../utils/formatters';

let brazilMapRegistered = false;

const METRICS = [
  { key: 'orders', label: 'Volume Order' },
  { key: 'gmv', label: 'GMV (R$)' },
  { key: 'avg_delivery_days', label: 'Lama Pengiriman' },
];

const VIEW_MODES = [
  { key: 'overall', label: 'Total 2017–18' },
  { key: 'animated', label: 'Animasi Bulanan' },
];

export function GeospatialBrazilSection({ geospatial, brazilGeo, isDark }) {
  const [mapReady, setMapReady] = useState(brazilMapRegistered);
  const [viewMode, setViewMode] = useState('overall');
  const [metric, setMetric] = useState('orders');
  const [frameIdx, setFrameIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const tokens = useMemo(() => getChartTokens(isDark), [isDark]);
  const frames = geospatial.monthly_frames || [];

  useEffect(() => {
    if (!brazilMapRegistered && brazilGeo) {
      echarts.registerMap('brazil', brazilGeo);
      brazilMapRegistered = true;
      setMapReady(true);
    }
  }, [brazilGeo]);

  useEffect(() => {
    if (!isPlaying || viewMode !== 'animated' || !frames.length) return undefined;
    const timer = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, 820);
    return () => window.clearInterval(timer);
  }, [isPlaying, viewMode, frames.length]);

  const stateMetaMap = useMemo(() => {
    const map = {};
    geospatial.states_overall.forEach((s) => {
      map[s.uf] = s;
    });
    return map;
  }, [geospatial]);

  const activeRows = useMemo(() => {
    if (viewMode === 'overall') {
      return geospatial.states_overall;
    }
    const frame = frames[frameIdx] || frames[0];
    return (frame?.states || []).map((st) => ({
      ...stateMetaMap[st.uf],
      ...st,
    }));
  }, [viewMode, geospatial.states_overall, frames, frameIdx, stateMetaMap]);

  const maxScale = useMemo(() => {
    if (metric === 'avg_delivery_days') return 30;
    if (viewMode === 'overall') {
      return Math.max(...geospatial.states_overall.map((s) => s[metric] || 0), 1);
    }
    let maxVal = 1;
    frames.forEach((f) => {
      f.states.forEach((s) => {
        if ((s[metric] || 0) > maxVal) maxVal = s[metric];
      });
    });
    return maxVal;
  }, [metric, viewMode, geospatial.states_overall, frames]);

  const option = useMemo(() => {
    if (!mapReady) return null;

    const mapData = activeRows.map((row) => ({
      name: row.uf,
      value: row[metric] ?? 0,
      meta: row,
    }));

    const colorRamp =
      metric === 'avg_delivery_days'
        ? isDark
          ? ['#065F46', '#0D9488', '#FF9F0A', '#FF453A']
          : ['#ECFDF5', '#6EE7B7', '#F59E0B', '#DC2626']
        : isDark
        ? ['#242428', '#0C4A6E', '#0A84FF', '#64D2FF']
        : ['#ECECF0', '#93C5FD', '#0071E3', '#003B8E'];

    return {
      animationDurationUpdate: 340,
      tooltip: {
        ...baseTooltip(tokens),
        trigger: 'item',
        formatter: (params) => {
          const meta = params.data?.meta;
          if (!meta) return `<strong>${params.name}</strong>`;
          return `<div style="font-weight:700;margin-bottom:4px;">${meta.name} (${meta.uf}) · ${meta.region}</div>
            <div>Order: <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${formatInt(meta.orders)}</strong></div>
            <div>GMV: <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${formatBRL(meta.gmv)}</strong></div>
            <div>Lama Pengiriman: <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${formatDecimal(meta.avg_delivery_days, 1)} hari</strong></div>
            ${
              viewMode === 'overall'
                ? `<div>Rating Ulasan: <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${formatDecimal(meta.avg_review_score, 2)} / 5</strong></div>`
                : ''
            }`;
        },
      },
      visualMap: {
        min: 0,
        max: maxScale,
        left: 14,
        bottom: 14,
        calculable: true,
        text:
          metric === 'avg_delivery_days'
            ? ['Lambat (hari)', 'Cepat']
            : ['Tinggi', 'Rendah'],
        textStyle: { color: tokens.textMuted, fontSize: 11 },
        inRange: { color: colorRamp },
      },
      series: [
        {
          name: 'Olist Brasil',
          type: 'map',
          map: 'brazil',
          roam: false,
          zoom: 1.12,
          label: {
            show: true,
            fontSize: 9.5,
            fontWeight: 600,
            color: isDark ? '#F5F5F7' : '#1D1D1F',
          },
          itemStyle: {
            areaColor: tokens.mapEmpty,
            borderColor: tokens.mapBorder,
            borderWidth: 1,
          },
          emphasis: {
            label: { show: true, color: '#FFFFFF', fontWeight: 700 },
            itemStyle: { areaColor: '#FF9500' },
          },
          data: mapData,
        },
      ],
    };
  }, [mapReady, activeRows, metric, maxScale, isDark, tokens, viewMode]);

  const rankedStates = useMemo(() => {
    return activeRows
      .slice()
      .sort((a, b) => (b[metric] || 0) - (a[metric] || 0))
      .slice(0, 8);
  }, [activeRows, metric]);

  const activeMonthLabel = frames[frameIdx]?.month ? formatMonthID(frames[frameIdx].month) : '';

  return (
    <section className="space-y-3">
      <SectionHeader
        id="geospatial"
        title="Peta Choropleth Geospasial Brasil & Animasi Bulanan"
        rightSlot={
          <>
            <SegmentedControl
              options={VIEW_MODES}
              value={viewMode}
              onChange={(nextMode) => {
                setViewMode(nextMode);
                if (nextMode === 'overall') setIsPlaying(false);
              }}
              layoutId="geo-view-mode"
              ariaLabel="Mode peta Brasil"
            />
            <SegmentedControl
              options={METRICS}
              value={metric}
              onChange={setMetric}
              layoutId="geo-metric"
              ariaLabel="Metrik peta Brasil"
              size="xs"
            />
          </>
        }
      />

      <div className="apple-surface rounded-[22px] p-4 sm:p-6 space-y-5">
        <AnimatePresence initial={false}>
          {viewMode === 'animated' && frames.length > 0 && (
            <motion.div
              key="animated-controls"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
              className="apple-inset flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0077ED] dark:bg-[#0A84FF] cursor-pointer apple-press shadow-[0_2px_8px_rgba(0,113,227,0.28)]"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? 'Jeda' : 'Putar Animasi'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setFrameIdx(0);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1D1D1F] hover:bg-black/[0.04] dark:border-white/[0.1] dark:bg-[#2C2C2E] dark:text-[#F5F5F7] dark:hover:bg-white/[0.1] cursor-pointer apple-press"
                  title="Reset ke Jan 2017"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <span className="ml-1.5 font-mono text-sm font-bold tabular-nums text-[#0071E3] dark:text-[#0A84FF]">
                  {activeMonthLabel}
                </span>
              </div>

              <FluidTimelineScrubber
                count={frames.length}
                value={frameIdx}
                onChange={setFrameIdx}
                onInteractStart={() => setIsPlaying(false)}
                startLabel="Jan 17"
                endLabel="Agu 18"
                ariaLabel="Geser atau jentik untuk memilih bulan animasi"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7">
            {mapReady ? (
              <EChartBox option={option} height={450} />
            ) : (
              <div className="flex h-[450px] items-center justify-center text-sm text-[#6E6E73]">
                Memuat geometri peta 27 negara bagian Brasil…
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                Top 8 Negara Bagian ({METRICS.find((m) => m.key === metric)?.label})
              </h3>
              <span className="text-xs font-mono tabular-nums text-[#6E6E73] dark:text-[#98989D]">
                {viewMode === 'overall' ? '2017–2018' : activeMonthLabel}
              </span>
            </div>

            <div className="apple-inset divide-y divide-black/[0.05] rounded-2xl dark:divide-white/[0.07]">
              {rankedStates.map((st, idx) => {
                const val = st[metric] || 0;
                const pct = Math.min(100, Math.max(4, (val / (rankedStates[0]?.[metric] || 1)) * 100));
                const formatted =
                  metric === 'gmv'
                    ? formatBRL(val, true)
                    : metric === 'avg_delivery_days'
                    ? `${formatDecimal(val, 1)} hari`
                    : `${formatInt(val)} order`;
                return (
                  <div key={st.uf} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#8E8E93] w-4">
                          {idx + 1}
                        </span>
                        <span className="inline-flex h-5 w-7 items-center justify-center rounded-md bg-white dark:bg-[#2C2C2E] font-mono text-[11px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                          {st.uf}
                        </span>
                        <span className="truncate text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {st.name}
                        </span>
                        <span className="hidden sm:inline text-[11px] text-[#8E8E93]">
                          · {st.region}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ width: `${pct}%` }}
                          transition={{ type: 'spring', bounce: 0, duration: 0.36 }}
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: metric === 'avg_delivery_days' ? '#F59E0B' : '#0071E3',
                          }}
                        />
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7] shrink-0">
                      {formatted}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
