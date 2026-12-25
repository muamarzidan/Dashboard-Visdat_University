import { useEffect, useMemo, useState } from 'react';
import * as echarts from 'echarts';
import { Play, Pause, RotateCcw } from 'lucide-react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
// import { InsightCallout } from '../common/InsightCallout';
import { baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatBRL, formatDecimal, formatInt, formatMonthID } from '../../utils/formatters';


let brazilMapRegistered = false;

const METRICS = [
  { key: 'orders', label: 'Volume Order' },
  { key: 'gmv', label: 'GMV (R$)' },
  { key: 'avg_delivery_days', label: 'Lama Pengiriman (Hari)' },
];

export function GeospatialBrazilSection({ geospatial, brazilGeo, isDark }) {
  const [mapReady, setMapReady] = useState(brazilMapRegistered);
  const [viewMode, setViewMode] = useState('overall'); // 'overall' | 'animated'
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
    }, 850);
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
    // Global monthly peak across frames so color scale stays consistent during animation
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
          ? ['#064E3B', '#0D9488', '#D97706', '#DC2626']
          : ['#ECFDF5', '#99F6E4', '#F59E0B', '#DC2626']
        : isDark
        ? ['#1E293B', '#115E59', '#0D9488', '#2DD4BF']
        : ['#F1F5F9', '#99F6E4', '#0F766E', '#134E4A'];

    return {
      animationDurationUpdate: 350,
      tooltip: {
        ...baseTooltip(tokens),
        trigger: 'item',
        formatter: (params) => {
          const meta = params.data?.meta;
          if (!meta) return `<strong>${params.name}</strong>`;
          return `<div style="font-weight:700;margin-bottom:4px;">${meta.name} (${meta.uf}) · ${meta.region}</div>
            <div>Order: <strong style="font-family:JetBrains Mono,monospace;">${formatInt(meta.orders)}</strong></div>
            <div>GMV: <strong style="font-family:JetBrains Mono,monospace;">${formatBRL(meta.gmv)}</strong></div>
            <div>Lama Pengiriman: <strong style="font-family:JetBrains Mono,monospace;">${formatDecimal(meta.avg_delivery_days, 1)} hari</strong></div>
            ${
              viewMode === 'overall'
                ? `<div>Rating Ulasan: <strong style="font-family:JetBrains Mono,monospace;">${formatDecimal(meta.avg_review_score, 2)} / 5</strong></div>`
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
            color: isDark ? '#E2E8F0' : '#0F172A',
          },
          itemStyle: {
            areaColor: tokens.mapEmpty,
            borderColor: tokens.mapBorder,
            borderWidth: 1,
          },
          emphasis: {
            label: { show: true, color: '#FFFFFF', fontWeight: 700 },
            itemStyle: { areaColor: '#D97706' },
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

  const spShare = useMemo(() => {
    const totalOrders = geospatial.states_overall.reduce((s, r) => s + r.orders, 0) || 1;
    const sp = stateMetaMap.SP?.orders || 0;
    return (sp / totalOrders) * 100;
  }, [geospatial.states_overall, stateMetaMap]);

  const activeMonthLabel = frames[frameIdx]?.month ? formatMonthID(frames[frameIdx].month) : '';

  return (
    <section className="space-y-4">
      <SectionHeader
        id="geospatial"
        title="Peta Choropleth Geospasial Brasil & Animasi Bulanan"
        badge="Materi Minggu 10 & 13 · Geospasial + Animasi"
        description="Distribusi transaksi dan kecepatan pengiriman di 27 negara bagian Brasil (UF), lengkap dengan pemutaran animasi evolusi bulanan 2017–2018."
        rightSlot={
          <>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900">
              {[
                { key: 'overall', label: 'Total 2017–18' },
                { key: 'animated', label: 'Animasi Bulanan' },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    setViewMode(m.key);
                    if (m.key === 'overall') setIsPlaying(false);
                  }}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === m.key
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Pilih metrik peta"
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
            >
              {METRICS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </>
        }
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 space-y-5">
        {viewMode === 'animated' && frames.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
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
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
                title="Reset ke Jan 2017"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <span className="ml-2 font-mono text-sm font-bold text-teal-800 dark:text-teal-300">
                {activeMonthLabel}
              </span>
            </div>

            <div className="flex items-center gap-3 flex-1 sm:max-w-md">
              <span className="text-[11px] font-mono text-slate-500">Jan 17</span>
              <input
                type="range"
                min={0}
                max={frames.length - 1}
                value={frameIdx}
                onChange={(e) => {
                  setIsPlaying(false);
                  setFrameIdx(Number(e.target.value));
                }}
                aria-label="Pilih bulan animasi"
                className="w-full accent-teal-700 cursor-pointer"
              />
              <span className="text-[11px] font-mono text-slate-500">Agu 18</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7">
            {mapReady ? (
              <EChartBox option={option} height={450} />
            ) : (
              <div className="flex h-[450px] items-center justify-center text-sm text-slate-500">
                Memuat geometri peta 27 negara bagian Brasil…
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Top 8 Negara Bagian ({METRICS.find((m) => m.key === metric)?.label})
              </h3>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {viewMode === 'overall' ? '2017–2018' : activeMonthLabel}
              </span>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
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
                        <span className="font-mono text-xs font-bold text-slate-400 w-4">
                          {idx + 1}
                        </span>
                        <span className="inline-flex h-5 w-7 items-center justify-center rounded bg-slate-100 font-mono text-[11px] font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                          {st.uf}
                        </span>
                        <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {st.name}
                        </span>
                        <span className="hidden sm:inline text-[11px] text-slate-400">
                          · {st.region}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: metric === 'avg_delivery_days' ? '#D97706' : '#0F766E',
                          }}
                        />
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-white shrink-0">
                      {formatted}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* <InsightCallout title="Konsentrasi Pasar di Sudeste & Kesenjangan Logistik Norte/Nordeste">
          Negara bagian <strong>São Paulo (SP)</strong> sendiri menyumbang{' '}
          <strong className="font-mono">{formatDecimal(spShare, 1)}%</strong> total pesanan nasional dengan rata-rata
          pengiriman tercepat (<strong>{formatDecimal(stateMetaMap.SP?.avg_delivery_days, 1)} hari</strong>).
          Sebaliknya, wilayah <em>Norte</em> &amp; <em>Nordeste</em> seperti <strong>RR, AP, AM, dan AL</strong>{' '}
          membutuhkan waktu kirim <strong>20–29 hari</strong> karena jarak dari pusat penjual yang terkonsentrasi di
          tenggara Brasil.
        </InsightCallout> */}
      </div>
    </section>
  );
}
