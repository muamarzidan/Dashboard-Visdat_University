import { useMemo, useState } from 'react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
// import { InsightCallout } from '../common/InsightCallout';
import { SERIES_PALETTE, baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatBRL, formatDateID, formatDecimal, formatInt } from '../../utils/formatters';


export function CalendarSeasonalSection({ calendar, isDark }) {
  const [metric, setMetric] = useState('orders'); // 'orders' | 'gmv'
  const tokens = useMemo(() => getChartTokens(isDark), [isDark]);

  const heatmapOption = useMemo(() => {
    const isGmv = metric === 'gmv';
    const data2017 = calendar.years['2017'].map((row) => [row[0], isGmv ? row[2] : row[1]]);
    const data2018 = calendar.years['2018'].map((row) => [row[0], isGmv ? row[2] : row[1]]);
    const maxCap = isGmv ? 65000 : 400; // Capped agar variasi harian normal tetap terbaca walau Black Friday ekstrem

    return {
      animationDuration: 450,
      tooltip: {
        ...baseTooltip(tokens),
        formatter: (p) => {
          const [dateStr, val] = p.value || [];
          const isBF = dateStr === calendar.peak_day.date;
          return `<div style="font-weight:700;margin-bottom:4px;">${formatDateID(dateStr)}${
            isBF ? ' · <span style="color:#D97706;">Black Friday!</span>' : ''
          }</div>
          <div>${isGmv ? 'GMV Harian' : 'Volume Order'}: <strong style="font-family:JetBrains Mono,monospace;">${
            isGmv ? formatBRL(val) : `${formatInt(val)} order`
          }</strong></div>`;
        },
      },
      visualMap: {
        min: 0,
        max: maxCap,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        text: ['Tinggi (≥ ' + (isGmv ? 'R$ 65Rb' : '400') + ')', 'Rendah'],
        textStyle: { color: tokens.textMuted, fontSize: 11 },
        inRange: {
          color: isDark
            ? ['#1E293B', '#115E59', '#0D9488', '#14B8A6', '#F59E0B']
            : ['#F1F5F9', '#CCFBF1', '#5EEAD4', '#0F766E', '#D97706'],
        },
      },
      calendar: [
        {
          top: 34,
          left: 48,
          right: 18,
          cellSize: ['auto', 16],
          range: '2017',
          itemStyle: { borderWidth: 2, borderColor: tokens.surfaceCard },
          splitLine: { lineStyle: { color: tokens.axisLine, width: 1 } },
          yearLabel: { color: tokens.textPrimary, fontWeight: 700, fontSize: 13 },
          monthLabel: { color: tokens.textMuted, fontSize: 11 },
          dayLabel: {
            firstDay: 1,
            nameMap: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
            color: tokens.textMuted,
            fontSize: 10,
          },
        },
        {
          top: 192,
          left: 48,
          right: 18,
          cellSize: ['auto', 16],
          range: ['2018-01-01', '2018-08-31'],
          itemStyle: { borderWidth: 2, borderColor: tokens.surfaceCard },
          splitLine: { lineStyle: { color: tokens.axisLine, width: 1 } },
          yearLabel: { color: tokens.textPrimary, fontWeight: 700, fontSize: 13 },
          monthLabel: { color: tokens.textMuted, fontSize: 11 },
          dayLabel: {
            firstDay: 1,
            nameMap: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
            color: tokens.textMuted,
            fontSize: 10,
          },
        },
      ],
      series: [
        { type: 'heatmap', coordinateSystem: 'calendar', calendarIndex: 0, data: data2017 },
        { type: 'heatmap', coordinateSystem: 'calendar', calendarIndex: 1, data: data2018 },
      ],
    };
  }, [calendar, metric, isDark, tokens]);

  const weekdayOption = useMemo(() => {
    const days = calendar.weekday_pattern;
    return {
      animationDuration: 400,
      tooltip: {
        ...baseTooltip(tokens),
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params) => {
          const p = params?.[0];
          if (!p) return '';
          const row = days[p.dataIndex];
          return `<div style="font-weight:700;margin-bottom:4px;">Hari ${row.day_id}</div>
            <div>Rata-rata: <strong style="font-family:JetBrains Mono,monospace;">${formatDecimal(row.avg_orders, 1)} order/hari</strong></div>
            <div>Total: <strong style="font-family:JetBrains Mono,monospace;">${formatInt(row.total_orders)} order</strong></div>`;
        },
      },
      grid: { left: 10, right: 16, top: 18, bottom: 16, containLabel: true },
      xAxis: {
        type: 'category',
        data: days.map((d) => d.day_id.slice(0, 3)),
        axisLine: { lineStyle: { color: tokens.axisLine } },
        axisLabel: { color: tokens.textMuted, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: tokens.splitLine } },
        axisLabel: { color: tokens.textMuted, fontSize: 11 },
      },
      series: [
        {
          type: 'bar',
          barWidth: '58%',
          data: days.map((d) => ({
            value: d.avg_orders,
            itemStyle: {
              borderRadius: [6, 6, 0, 0],
              color: d.day_idx >= 5 ? SERIES_PALETTE.slate : SERIES_PALETTE.primary,
            },
          })),
        },
      ],
    };
  }, [calendar, tokens]);

  return (
    <section className="space-y-4">
      <SectionHeader
        id="calendar"
        title="Calendar Heatmap & Pola Musiman Mingguan"
        badge="Wajib Rubrik · Plot 4"
        description="Memetakan kepadatan transaksi harian sepanjang 2017–2018 serta perbandingan ritme belanja hari kerja (weekday) dibanding akhir pekan."
        rightSlot={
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
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Kepadatan Transaksi Harian (2017 – Agu 2018)
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300">
              Puncak: {formatDateID(calendar.peak_day.date)} ({formatInt(calendar.peak_day.orders)} order)
            </span>
          </div>
          <EChartBox option={heatmapOption} height={360} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Rata-rata Order per Hari (Weekday vs Weekend)
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Warna teal menandai hari kerja (Sen–Jum), abu-abu menandai akhir pekan (Sab–Min).
            </p>
            <div className="mt-3">
              <EChartBox option={weekdayOption} height={240} />
            </div>
          </div>

          {/* <InsightCallout title="Pola Musiman Mingguan & Anomali Black Friday">
            Transaksi tertinggi terjadi pada <strong>Senin–Selasa</strong> dan turun signifikan sekitar{' '}
            <strong>25–30% pada Sabtu–Minggu</strong>. Lonjakan ekstrem tunggal terjadi pada{' '}
            <strong>{formatDateID(calendar.peak_day.date)}</strong> (<em>{calendar.peak_day.label}</em>) dengan{' '}
            <strong className="font-mono">{formatInt(calendar.peak_day.orders)}</strong> order (
            <strong className="font-mono">{formatBRL(calendar.peak_day.gmv)}</strong>).
          </InsightCallout> */}
        </div>
      </div>
    </section>
  );
}
