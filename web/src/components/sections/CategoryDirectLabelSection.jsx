import { useMemo, useState } from 'react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
// import { InsightCallout } from '../common/InsightCallout';
import { CATEGORY_COLORS, baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatBRL, formatInt, formatMonthID } from '../../utils/formatters';


export function CategoryDirectLabelSection({ categories, periodMode, isDark }) {
  const [metric, setMetric] = useState('items'); // 'items' | 'gmv'
  const [focusedKey, setFocusedKey] = useState(null);

  const catData = categories[periodMode];
  const tokens = useMemo(() => getChartTokens(isDark), [isDark]);

  const option = useMemo(() => {
    const months = catData.months;
    const isGmv = metric === 'gmv';

    return {
      animationDuration: 500,
      tooltip: {
        ...baseTooltip(tokens),
        trigger: 'axis',
        formatter: (params) => {
          if (!params?.length) return '';
          const sorted = params.slice().sort((a, b) => (b.value || 0) - (a.value || 0));
          const rows = sorted
            .map(
              (p) =>
                `<div style="display:flex;justify-content:space-between;gap:16px;margin-top:4px;">
                  <span>${p.marker}${p.seriesName}</span>
                  <strong style="font-family:JetBrains Mono,monospace;">${
                    isGmv ? formatBRL(p.value) : `${formatInt(p.value)} item`
                  }</strong>
                </div>`
            )
            .join('');
          return `<div style="font-weight:700;margin-bottom:4px;">${formatMonthID(params[0].axisValue)}</div>${rows}`;
        },
      },
      // Legend disembunyikan agar murni memakai Direct Labeling di ujung garis sesuai ketentuan Midterm Project.pdf
      grid: { left: 16, right: 170, top: 20, bottom: 20, containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: months,
        axisLine: { lineStyle: { color: tokens.axisLine } },
        axisLabel: { color: tokens.textMuted, fontSize: 11, formatter: formatMonthID },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: tokens.splitLine } },
        axisLabel: {
          color: tokens.textMuted,
          fontSize: 11,
          formatter: (v) =>
            isGmv
              ? v >= 1_000
                ? `R$ ${Math.round(v / 1_000)}Rb`
                : v
              : formatInt(v),
        },
      },
      series: catData.series.map((s, idx) => {
        const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
        const dimmed = focusedKey && focusedKey !== s.key;
        return {
          name: s.label,
          type: 'line',
          smooth: 0.2,
          showSymbol: false,
          data: isGmv ? s.monthly_gmv : s.monthly_items,
          lineStyle: {
            width: focusedKey === s.key ? 3.5 : 2.2,
            color,
            opacity: dimmed ? 0.18 : 1,
          },
          itemStyle: { color, opacity: dimmed ? 0.2 : 1 },
          emphasis: { focus: 'series' },
          endLabel: {
            show: true,
            distance: 8,
            formatter: '{a}',
            color: dimmed ? tokens.textMuted : color,
            opacity: dimmed ? 0.35 : 1,
            fontSize: 11.5,
            fontWeight: 700,
            fontFamily: '"Plus Jakarta Sans", sans-serif',
          },
          labelLayout: {
            moveOverlap: 'shiftY',
          },
        };
      }),
    };
  }, [catData, metric, focusedKey, tokens]);

  return (
    <section className="space-y-4">
      <SectionHeader
        id="categories"
        title="Multiple Time Series: Top 5 Kategori Produk (Direct Labeling)"
        badge="Wajib Rubrik · Plot 3"
        description="Perbandingan 5 kategori produk terbesar dengan label langsung di ujung garis agar grafik tetap bersih dan bebas dari spaghetti chart."
        rightSlot={
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900">
            {[
              { key: 'items', label: 'Jumlah Item' },
              { key: 'gmv', label: 'GMV (R$)' },
            ].map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMetric(m.key)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  metric === m.key
                    ? 'bg-white text-teal-800 shadow-xs dark:bg-slate-800 dark:text-teal-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Sorot kategori:
          </span>
          <button
            type="button"
            onClick={() => setFocusedKey(null)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              focusedKey === null
                ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            Semua (5)
          </button>
          {catData.series.map((s, idx) => {
            const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
            const active = focusedKey === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setFocusedKey(active ? null : s.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-slate-400 bg-slate-100 text-slate-900 dark:border-slate-500 dark:bg-slate-800 dark:text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                {s.label}
              </button>
            );
          })}
        </div>

        <EChartBox option={option} height={380} />

        {/* <InsightCallout title="Pergeseran Pemimpin Kategori Sepanjang 2017–2018">
          <strong>Bed Bath Table</strong> memimpin total volume item (
          <strong className="font-mono">{formatInt(catData.series[0]?.total_items)}</strong> item), namun{' '}
          <strong>Health &amp; Beauty</strong> tumbuh paling agresif pada pertengahan 2018 hingga menyalip di
          beberapa bulan terakhir sekaligus menjadi pemimpin <strong>GMV</strong> tertinggi.
        </InsightCallout> */}
      </div>
    </section>
  );
}
