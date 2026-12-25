import { useMemo, useState } from 'react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
import { SegmentedControl } from '../common/SegmentedControl';
import { CATEGORY_COLORS, baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatBRL, formatInt, formatMonthID } from '../../utils/formatters';

const METRIC_OPTIONS = [
  { key: 'items', label: 'Jumlah Item' },
  { key: 'gmv', label: 'GMV (R$)' },
];

export function CategoryDirectLabelSection({ categories, periodMode, isDark }) {
  const [metric, setMetric] = useState('items');
  const [focusedKey, setFocusedKey] = useState(null);

  const catData = categories[periodMode];
  const tokens = useMemo(() => getChartTokens(isDark), [isDark]);

  const option = useMemo(() => {
    const months = catData.months;
    const isGmv = metric === 'gmv';

    return {
      animationDuration: 460,
      animationEasing: 'cubicOut',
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
                  <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${
                    isGmv ? formatBRL(p.value) : `${formatInt(p.value)} item`
                  }</strong>
                </div>`
            )
            .join('');
          return `<div style="font-weight:700;margin-bottom:4px;">${formatMonthID(params[0].axisValue)}</div>${rows}`;
        },
      },
      grid: { left: 16, right: 174, top: 20, bottom: 20, containLabel: true },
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
          smooth: 0.22,
          showSymbol: false,
          data: isGmv ? s.monthly_gmv : s.monthly_items,
          lineStyle: {
            width: focusedKey === s.key ? 3.4 : 2.2,
            color,
            opacity: dimmed ? 0.16 : 1,
          },
          itemStyle: { color, opacity: dimmed ? 0.18 : 1 },
          emphasis: { focus: 'series' },
          endLabel: {
            show: true,
            distance: 10,
            formatter: '{a}',
            color: dimmed ? tokens.textMuted : color,
            opacity: dimmed ? 0.35 : 1,
            fontSize: 11.5,
            fontWeight: 700,
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Plus Jakarta Sans", sans-serif',
          },
          labelLayout: {
            moveOverlap: 'shiftY',
          },
        };
      }),
    };
  }, [catData, metric, focusedKey, tokens]);

  return (
    <section className="space-y-3">
      <SectionHeader
        id="categories"
        title="Multiple Time Series: Top 5 Kategori Produk (Direct Labeling)"
        rightSlot={
          <SegmentedControl
            options={METRIC_OPTIONS}
            value={metric}
            onChange={setMetric}
            layoutId="categories-metric"
            ariaLabel="Metrik kategori produk"
          />
        }
      />

      <div className="apple-surface rounded-[22px] p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#6E6E73] dark:text-[#98989D]">
            Sorot kategori
          </span>
          <button
            type="button"
            aria-pressed={focusedKey === null}
            onClick={() => setFocusedKey(null)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer apple-press ${
              focusedKey === null
                ? 'border-transparent bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F]'
                : 'border-black/[0.08] bg-black/[0.025] text-[#6E6E73] hover:text-[#1D1D1F] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#98989D] dark:hover:text-white'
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
                aria-pressed={active}
                onClick={() => setFocusedKey(active ? null : s.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer apple-press ${
                  active
                    ? 'border-[#1D1D1F]/25 bg-black/[0.08] text-[#1D1D1F] dark:border-white/30 dark:bg-white/[0.14] dark:text-white'
                    : 'border-black/[0.08] bg-black/[0.025] text-[#6E6E73] hover:text-[#1D1D1F] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#98989D] dark:hover:text-white'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                {s.label}
              </button>
            );
          })}
        </div>

        <EChartBox option={option} height={380} />
      </div>
    </section>
  );
}
