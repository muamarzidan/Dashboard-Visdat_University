import { useMemo, useState } from 'react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
import { SegmentedControl } from '../common/SegmentedControl';
// import { InsightCallout } from '../common/InsightCallout';
import { SERIES_PALETTE, baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatBRL, formatDateID, formatDecimal, formatInt, formatMonthID } from '../../utils/formatters';

const MA_CONFIG = [
  { key: '7', label: 'MA 7 Hari', color: SERIES_PALETTE.primary },
  { key: '14', label: 'MA 14 Hari', color: SERIES_PALETTE.violet },
  { key: '30', label: 'MA 30 Hari', color: SERIES_PALETTE.amber },
];

const FIT_OPTIONS = [
  { key: 'none', label: 'Tanpa Fit' },
  { key: 'linear', label: 'Linear' },
  { key: 'poly2', label: 'Poly Deg-2' },
  { key: 'poly3', label: 'Poly Deg-3' },
];

const GRANULARITY_OPTIONS = [
  { key: 'daily', label: 'Harian' },
  { key: 'monthly', label: 'Bulanan' },
];

const METRIC_OPTIONS = [
  { key: 'orders', label: 'Volume Order' },
  { key: 'gmv', label: 'GMV (R$)' },
];

export function TrendAnalysisSection({ timeSeries, periodMode, isDark }) {
  const [granularity, setGranularity] = useState('daily');
  const [metric, setMetric] = useState('orders');
  const [activeMAs, setActiveMAs] = useState(['7', '30']);
  const [fitMode, setFitMode] = useState('poly2');

  const periodData = timeSeries[periodMode];
  const dataset = periodData[granularity];
  const isDaily = granularity === 'daily';
  const tokens = useMemo(() => getChartTokens(isDark), [isDark]);

  const toggleMA = (key) => {
    setActiveMAs((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const activeFitObj = fitMode !== 'none' ? dataset.fits[metric][fitMode] : null;

  const option = useMemo(() => {
    const xData = isDaily ? dataset.dates : dataset.months;
    const rawValues = dataset[metric];
    const metricLabel = metric === 'orders' ? 'Volume Order' : 'GMV (R$)';

    const series = [
      {
        name: `Data Asli (${metricLabel})`,
        type: 'line',
        data: rawValues,
        showSymbol: !isDaily,
        symbolSize: 6,
        lineStyle: {
          width: isDaily ? 1.25 : 2.5,
          color: isDaily ? tokens.rawLine : SERIES_PALETTE.primary,
        },
        itemStyle: { color: isDaily ? tokens.rawLine : SERIES_PALETTE.primary },
        // Crisp high-contrast Apple pill badge for Peak (fixes Light Mode white-on-white clipping!)
        markPoint: isDaily
          ? {
              symbol: 'circle',
              symbolSize: 10,
              data: [
                {
                  type: 'max',
                  name: 'Puncak',
                  itemStyle: {
                    color: tokens.peakDot,
                    borderColor: tokens.surfaceCard,
                    borderWidth: 2,
                  },
                  label: {
                    show: true,
                    position: 'top',
                    distance: 10,
                    formatter: 'Puncak',
                    color: tokens.peakText,
                    backgroundColor: tokens.peakBg,
                    borderColor: tokens.peakBorder,
                    borderWidth: 1,
                    borderRadius: 999,
                    padding: [4, 10],
                    fontSize: 11,
                    fontWeight: 700,
                    fontFamily:
                      '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Plus Jakarta Sans", sans-serif',
                  },
                },
              ],
            }
          : undefined,
      },
    ];

    if (isDaily) {
      MA_CONFIG.forEach((cfg) => {
        if (activeMAs.includes(cfg.key)) {
          series.push({
            name: cfg.label,
            type: 'line',
            data: dataset.ma[metric][cfg.key],
            showSymbol: false,
            smooth: 0.15,
            lineStyle: { width: cfg.key === '30' ? 2.6 : 2, color: cfg.color },
            itemStyle: { color: cfg.color },
          });
        }
      });
    }

    if (activeFitObj) {
      const fitName = FIT_OPTIONS.find((f) => f.key === fitMode)?.label || 'Model Fit';
      series.push({
        name: `${fitName} (R² = ${formatDecimal(activeFitObj.r2, 2)})`,
        type: 'line',
        data: activeFitObj.values,
        showSymbol: false,
        lineStyle: {
          width: 2.3,
          type: 'dashed',
          color: SERIES_PALETTE.rose,
        },
        itemStyle: { color: SERIES_PALETTE.rose },
      });
    }

    return {
      animationDuration: 420,
      animationEasing: 'cubicOut',
      tooltip: {
        ...baseTooltip(tokens),
        trigger: 'axis',
        formatter: (params) => {
          if (!params?.length) return '';
          const rawLabel = params[0].axisValue;
          const title = isDaily ? formatDateID(rawLabel) : formatMonthID(rawLabel);
          const rows = params
            .map((p) => {
              const valStr =
                p.value == null
                  ? '<span style="opacity:0.55">NaN (awal window)</span>'
                  : metric === 'gmv'
                  ? formatBRL(p.value)
                  : `${formatInt(p.value)} order`;
              return `<div style="display:flex;justify-content:space-between;gap:16px;margin-top:4px;">
                <span>${p.marker}${p.seriesName}</span>
                <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${valStr}</strong>
              </div>`;
            })
            .join('');
          return `<div style="font-weight:700;margin-bottom:4px;">${title}</div>${rows}`;
        },
      },
      legend: {
        top: 0,
        left: 0,
        textStyle: { color: tokens.textMuted, fontSize: 12 },
        itemWidth: 16,
        itemHeight: 8,
      },
      grid: { left: 16, right: 20, top: 58, bottom: isDaily ? 56 : 24, containLabel: true },
      xAxis: {
        type: 'category',
        data: xData,
        boundaryGap: false,
        axisLine: { lineStyle: { color: tokens.axisLine } },
        axisLabel: {
          color: tokens.textMuted,
          fontSize: 11,
          formatter: (val) => (isDaily ? val.slice(0, 7) : formatMonthID(val)),
        },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: tokens.splitLine } },
        axisLabel: {
          color: tokens.textMuted,
          fontSize: 11,
          formatter: (v) =>
            metric === 'gmv'
              ? v >= 1_000_000
                ? `${(v / 1_000_000).toFixed(1)}Jt`
                : v >= 1_000
                ? `${Math.round(v / 1_000)}Rb`
                : v
              : formatInt(v),
        },
      },
      dataZoom: isDaily
        ? [
            { type: 'inside', start: 0, end: 100 },
            {
              type: 'slider',
              height: 22,
              bottom: 6,
              borderColor: tokens.axisLine,
              fillerColor: isDark ? 'rgba(10, 132, 255, 0.2)' : 'rgba(0, 113, 227, 0.14)',
              handleStyle: { color: SERIES_PALETTE.primary, borderColor: tokens.surfaceCard },
              textStyle: { color: tokens.textMuted, fontSize: 10 },
            },
          ]
        : [],
      series,
    };
  }, [dataset, isDaily, metric, activeMAs, activeFitObj, fitMode, tokens, isDark]);

  return (
    <section className="space-y-3">
      <SectionHeader
        id="trend"
        title="Line Plot & Analisis Tren (Moving Average + Fitting Model)"
        rightSlot={
          <>
            <SegmentedControl
              options={GRANULARITY_OPTIONS}
              value={granularity}
              onChange={setGranularity}
              layoutId="trend-granularity"
              ariaLabel="Granularitas waktu"
            />
            <SegmentedControl
              options={METRIC_OPTIONS}
              value={metric}
              onChange={setMetric}
              layoutId="trend-metric"
              ariaLabel="Metrik analisis tren"
            />
          </>
        }
      />

      <div className="apple-surface rounded-[22px] p-4 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#6E6E73] dark:text-[#98989D] mr-0.5">
              Moving Average
            </span>
            {MA_CONFIG.map((cfg) => {
              const active = activeMAs.includes(cfg.key);
              return (
                <button
                  key={cfg.key}
                  type="button"
                  disabled={!isDaily}
                  aria-pressed={active && isDaily}
                  onClick={() => toggleMA(cfg.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer apple-press disabled:opacity-40 disabled:cursor-not-allowed ${
                    active && isDaily
                      ? 'border-transparent bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F]'
                      : 'border-black/[0.08] bg-black/[0.025] text-[#6E6E73] hover:text-[#1D1D1F] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#98989D] dark:hover:text-white'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: cfg.color }}
                  />
                  {cfg.label}
                </button>
              );
            })}
            {!isDaily && (
              <span className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                (Aktif pada tampilan Harian)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#6E6E73] dark:text-[#98989D] mr-0.5">
              Fitting Model
            </span>
            <SegmentedControl
              options={FIT_OPTIONS.map((f) => ({
                ...f,
                activeTextClass:
                  f.key !== 'none' ? 'text-[#D70015] dark:text-[#FF453A]' : undefined,
              }))}
              value={fitMode}
              onChange={setFitMode}
              layoutId="trend-fit-mode"
              ariaLabel="Model fitting matematika"
              rounded="full"
              size="xs"
            />
          </div>
        </div>

        <EChartBox option={option} height={420} />
      </div>
    </section>
  );
}
