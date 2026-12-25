import { useMemo, useState } from 'react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
// import { InsightCallout } from '../common/InsightCallout';
import { SERIES_PALETTE, baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatBRL, formatDateID, formatDecimal, formatInt, formatMonthID } from '../../utils/formatters';


const MA_CONFIG = [
  { key: '7', label: 'MA 7 Hari', color: SERIES_PALETTE.secondary },
  { key: '14', label: 'MA 14 Hari', color: SERIES_PALETTE.violet },
  { key: '30', label: 'MA 30 Hari', color: SERIES_PALETTE.amber },
];

const FIT_OPTIONS = [
  { key: 'none', label: 'Tanpa Fit' },
  { key: 'linear', label: 'Linear (Deg-1)' },
  { key: 'poly2', label: 'Polinomial (Deg-2)' },
  { key: 'poly3', label: 'Polinomial (Deg-3)' },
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
  const nanCounts = periodData.daily.ma.nan_counts;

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
        markPoint: isDaily
          ? {
              symbolSize: 42,
              label: { fontSize: 10, fontWeight: 600 },
              data: [
                {
                  type: 'max',
                  name: 'Puncak',
                  itemStyle: { color: SERIES_PALETTE.amber },
                  label: {
                    formatter: () => 'Puncak',
                    color: '#FFFFFF',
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
            lineStyle: { width: cfg.key === '30' ? 2.8 : 2, color: cfg.color },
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
          width: 2.5,
          type: 'dashed',
          color: SERIES_PALETTE.rose,
        },
        itemStyle: { color: SERIES_PALETTE.rose },
      });
    }

    return {
      animationDuration: 450,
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
                  ? '<span style="opacity:0.6">NaN (awal window)</span>'
                  : metric === 'gmv'
                  ? formatBRL(p.value)
                  : `${formatInt(p.value)} order`;
              return `<div style="display:flex;justify-content:space-between;gap:16px;margin-top:4px;">
                <span>${p.marker}${p.seriesName}</span>
                <strong style="font-family:JetBrains Mono,monospace;">${valStr}</strong>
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
      grid: { left: 16, right: 20, top: 44, bottom: isDaily ? 56 : 24, containLabel: true },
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
              textStyle: { color: tokens.textMuted, fontSize: 10 },
            },
          ]
        : [],
      series,
    };
  }, [dataset, isDaily, metric, activeMAs, activeFitObj, fitMode, tokens]);

  return (
    <section className="space-y-4">
      <SectionHeader
        id="trend"
        title="Line Plot & Analisis Tren (Moving Average + Fitting Model)"
        badge="Wajib Rubrik · Plot 1 & Tren"
        description="Pola utama transaksi sepanjang waktu dilengkapi penghalusan Moving Average multi-window dan regresi matematika numpy.polyfit."
        rightSlot={
          <>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900">
              {[
                { key: 'daily', label: 'Harian' },
                { key: 'monthly', label: 'Bulanan' },
              ].map((g) => (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => setGranularity(g.key)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    granularity === g.key
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900">
              {[
                { key: 'orders', label: 'Volume Order' },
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
          </>
        }
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 space-y-5">
        {/* Control bar for Moving Average & Polyfit */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              Moving Average:
            </span>
            {MA_CONFIG.map((cfg) => {
              const active = activeMAs.includes(cfg.key);
              return (
                <button
                  key={cfg.key}
                  type="button"
                  disabled={!isDaily}
                  onClick={() => toggleMA(cfg.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    active && isDaily
                      ? 'border-slate-300 bg-slate-900 text-white dark:border-slate-600 dark:bg-slate-100 dark:text-slate-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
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
              <span className="text-xs text-slate-500 dark:text-slate-400">
                (Aktif pada tampilan Harian)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              Fitting Model:
            </span>
            {FIT_OPTIONS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFitMode(f.key)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  fitMode === f.key
                    ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <EChartBox option={option} height={410} />

        {/* Dynamic analytical readout: NaN Trade-off + Polyfit R² */}
        {/* <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <InsightCallout title="Trade-off Window Moving Average (Efek NaN di Awal Periode)">
            Semakin besar jendela <em>Moving Average</em>, fluktuasi harian (<em>noise</em>) makin halus, tetapi
            semakin banyak titik awal yang hilang (<code>NaN</code>):{' '}
            <strong className="font-mono text-slate-900 dark:text-white">
              MA-7 = {nanCounts['7']} hari NaN
            </strong>
            ,{' '}
            <strong className="font-mono text-slate-900 dark:text-white">
              MA-14 = {nanCounts['14']} hari NaN
            </strong>
            , dan{' '}
            <strong className="font-mono text-slate-900 dark:text-white">
              MA-30 = {nanCounts['30']} hari NaN
            </strong>
            . MA-7 responsif menangkap lonjakan Black Friday Nov 2017, sedangkan MA-30 menegaskan tren ekspansi dan
            fase stabilisasi di pertengahan 2018.
          </InsightCallout>

          <InsightCallout title="Evaluasi Fitting Model (numpy.polyfit)">
            {activeFitObj ? (
              <>
                Model aktif{' '}
                <strong className="text-slate-900 dark:text-white">
                  {FIT_OPTIONS.find((f) => f.key === fitMode)?.label}
                </strong>{' '}
                menghasilkan koefisien determinasi{' '}
                <strong className="font-mono text-rose-700 dark:text-rose-400">
                  R² = {formatDecimal(activeFitObj.r2, 2)}
                </strong>{' '}
                dengan persamaan{' '}
                <code className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  {activeFitObj.equation}
                </code>
                . Polinomial derajat 2–3 menangkap perlambatan pertumbuhan pada semester I 2018 jauh lebih akurat
                dibanding garis linear murni.
              </>
            ) : (
              <>
                Pilih salah satu model <strong>Linear</strong> atau <strong>Polinomial (Deg-2 / Deg-3)</strong> di
                atas untuk membandingkan garis kecenderungan matematis dan skor <code>R²</code> terhadap data aktual.
              </>
            )}
          </InsightCallout>
        </div> */}
      </div>
    </section>
  );
}
