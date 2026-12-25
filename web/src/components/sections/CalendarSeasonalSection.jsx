import { useMemo, useState } from 'react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
import { SegmentedControl } from '../common/SegmentedControl';
import { SERIES_PALETTE, baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatBRL, formatDateID, formatDecimal, formatInt } from '../../utils/formatters';

const METRIC_OPTIONS = [
  { key: 'orders', label: 'Volume Order' },
  { key: 'gmv', label: 'GMV (R$)' },
];

export function CalendarSeasonalSection({ calendar, isDark }) {
  const [metric, setMetric] = useState('orders');
  const tokens = useMemo(() => getChartTokens(isDark), [isDark]);

  const heatmapOption = useMemo(() => {
    const isGmv = metric === 'gmv';
    const data2017 = calendar.years['2017'].map((row) => [row[0], isGmv ? row[2] : row[1]]);
    const data2018 = calendar.years['2018'].map((row) => [row[0], isGmv ? row[2] : row[1]]);
    const maxCap = isGmv ? 65000 : 400;

    return {
      animationDuration: 420,
      tooltip: {
        ...baseTooltip(tokens),
        formatter: (p) => {
          const [dateStr, val] = p.value || [];
          const isBF = dateStr === calendar.peak_day.date;
          return `<div style="font-weight:700;margin-bottom:4px;">${formatDateID(dateStr)}${
            isBF ? ' · <span style="color:#F59E0B;">Black Friday!</span>' : ''
          }</div>
          <div>${isGmv ? 'GMV Harian' : 'Volume Order'}: <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${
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
            ? ['#242428', '#0C4A6E', '#0071E3', '#38BDF8', '#FF9F0A']
            : ['#F0F0F5', '#CFE7FF', '#60A5FA', '#0071E3', '#F59E0B'],
        },
      },
      calendar: [
        {
          top: 34,
          left: 48,
          right: 18,
          cellSize: ['auto', 16],
          range: '2017',
          itemStyle: { borderWidth: 2.5, borderColor: tokens.surfaceCard, borderRadius: 3 },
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
          itemStyle: { borderWidth: 2.5, borderColor: tokens.surfaceCard, borderRadius: 3 },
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
      animationDuration: 380,
      tooltip: {
        ...baseTooltip(tokens),
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params) => {
          const p = params?.[0];
          if (!p) return '';
          const row = days[p.dataIndex];
          return `<div style="font-weight:700;margin-bottom:4px;">Hari ${row.day_id}</div>
            <div>Rata-rata: <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${formatDecimal(row.avg_orders, 1)} order/hari</strong></div>
            <div>Total: <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${formatInt(row.total_orders)} order</strong></div>`;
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
              borderRadius: [7, 7, 0, 0],
              color: d.day_idx >= 5 ? SERIES_PALETTE.slate : SERIES_PALETTE.primary,
            },
          })),
        },
      ],
    };
  }, [calendar, tokens]);

  return (
    <section className="space-y-3">
      <SectionHeader
        id="calendar"
        title="Calendar Heatmap & Pola Musiman Mingguan"
        rightSlot={
          <SegmentedControl
            options={METRIC_OPTIONS}
            value={metric}
            onChange={setMetric}
            layoutId="calendar-metric"
            ariaLabel="Metrik kalender harian"
          />
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 apple-surface rounded-[22px] p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              Kepadatan Transaksi Harian (2017 – Agu 2018)
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 px-3 py-1 text-xs font-semibold text-[#78350F] dark:bg-[#FF9F0A]/18 dark:border-[#FF9F0A]/40 dark:text-[#FFE082]">
              Puncak: {formatDateID(calendar.peak_day.date)} ({formatInt(calendar.peak_day.orders)} order)
            </span>
          </div>
          <EChartBox option={heatmapOption} height={360} />
        </div>

        <div className="apple-surface rounded-[22px] p-4 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              Rata-rata Order per Hari (Weekday vs Weekend)
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#6E6E73] dark:text-[#98989D]">
              Biru menandai hari kerja (Sen–Jum), abu-abu menandai akhir pekan (Sab–Min).
            </p>
            <div className="mt-4">
              <EChartBox option={weekdayOption} height={270} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
