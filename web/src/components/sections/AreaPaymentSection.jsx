import { useMemo, useState } from 'react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
import { SegmentedControl } from '../common/SegmentedControl';
import { SERIES_PALETTE, baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatBRL, formatDecimal, formatInt, formatMonthID } from '../../utils/formatters';

const PAYMENT_META = [
  { key: 'credit_card', label: 'Kartu Kredit', color: '#0071E3' },
  { key: 'boleto', label: 'Boleto (Transfer Brasil)', color: '#0D9488' },
  { key: 'voucher', label: 'Voucher', color: '#FF9500' },
  { key: 'debit_card', label: 'Kartu Debit', color: '#5856D6' },
];

const VIEW_OPTIONS = [
  { key: 'stacked', label: 'Stacked Pembayaran' },
  { key: 'cumulative_gmv', label: 'Akumulasi GMV' },
  { key: 'cumulative_orders', label: 'Akumulasi Order' },
];

export function AreaPaymentSection({ timeSeries, periodMode, isDark }) {
  const [viewMode, setViewMode] = useState('stacked');
  const monthly = timeSeries[periodMode].monthly;
  const tokens = useMemo(() => getChartTokens(isDark), [isDark]);

  const paymentTotals = useMemo(() => {
    const totals = PAYMENT_META.map((pm) => ({
      ...pm,
      total: (monthly.payments[pm.key] || []).reduce((acc, v) => acc + v, 0),
    }));
    const grandTotal = totals.reduce((acc, t) => acc + t.total, 0) || 1;
    return totals.map((t) => ({ ...t, share: (t.total / grandTotal) * 100 }));
  }, [monthly]);

  const option = useMemo(() => {
    const xMonths = monthly.months;

    if (viewMode === 'stacked') {
      return {
        animationDuration: 420,
        animationEasing: 'cubicOut',
        tooltip: {
          ...baseTooltip(tokens),
          trigger: 'axis',
          axisPointer: { type: 'cross' },
          formatter: (params) => {
            if (!params?.length) return '';
            const total = params.reduce((sum, p) => sum + (Number(p.value) || 0), 0);
            const rows = params
              .slice()
              .reverse()
              .map(
                (p) =>
                  `<div style="display:flex;justify-content:space-between;gap:16px;margin-top:4px;">
                    <span>${p.marker}${p.seriesName}</span>
                    <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${formatBRL(p.value)}</strong>
                  </div>`
              )
              .join('');
            return `<div style="font-weight:700;margin-bottom:4px;">${formatMonthID(params[0].axisValue)}</div>
              ${rows}
              <div style="border-top:1px solid ${tokens.tooltipBorder};margin-top:6px;padding-top:6px;display:flex;justify-content:space-between;">
                <span>Total Pembayaran</span>
                <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${formatBRL(total)}</strong>
              </div>`;
          },
        },
        legend: {
          top: 0,
          left: 0,
          textStyle: { color: tokens.textMuted, fontSize: 12 },
        },
        grid: { left: 16, right: 20, top: 42, bottom: 20, containLabel: true },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: xMonths,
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
              v >= 1_000_000 ? `R$ ${(v / 1_000_000).toFixed(1)}Jt` : `R$ ${Math.round(v / 1_000)}Rb`,
          },
        },
        series: PAYMENT_META.map((pm) => ({
          name: pm.label,
          type: 'line',
          stack: 'payments',
          smooth: 0.22,
          showSymbol: false,
          lineStyle: { width: 1.5, color: pm.color },
          itemStyle: { color: pm.color },
          areaStyle: { opacity: 0.72, color: pm.color },
          data: monthly.payments[pm.key],
        })),
      };
    }

    const isGmv = viewMode === 'cumulative_gmv';
    const dataSeries = isGmv ? monthly.cumulative_gmv : monthly.cumulative_orders;
    const color = isGmv ? SERIES_PALETTE.teal : SERIES_PALETTE.primary;

    return {
      animationDuration: 420,
      animationEasing: 'cubicOut',
      tooltip: {
        ...baseTooltip(tokens),
        trigger: 'axis',
        formatter: (params) => {
          const p = params?.[0];
          if (!p) return '';
          return `<div style="font-weight:700;margin-bottom:4px;">${formatMonthID(p.axisValue)}</div>
            <div>${p.marker}${p.seriesName}: <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${
            isGmv ? formatBRL(p.value) : `${formatInt(p.value)} order`
          }</strong></div>`;
        },
      },
      grid: { left: 16, right: 20, top: 28, bottom: 20, containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: xMonths,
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
            isGmv ? `R$ ${(v / 1_000_000).toFixed(0)}Jt` : `${Math.round(v / 1_000)}Rb`,
        },
      },
      series: [
        {
          name: isGmv ? 'Akumulasi GMV' : 'Akumulasi Volume Order',
          type: 'line',
          smooth: 0.25,
          showSymbol: false,
          lineStyle: { width: 2.5, color },
          itemStyle: { color },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: isGmv ? 'rgba(13, 148, 136, 0.34)' : 'rgba(0, 113, 227, 0.32)',
                },
                { offset: 1, color: 'rgba(0, 113, 227, 0.02)' },
              ],
            },
          },
          data: dataSeries,
        },
      ],
    };
  }, [monthly, viewMode, tokens]);

  return (
    <section className="space-y-3">
      <SectionHeader
        id="area"
        title="Area Plot: Akumulasi Volume & Komposisi Metode Pembayaran"
        rightSlot={
          <SegmentedControl
            options={VIEW_OPTIONS}
            value={viewMode}
            onChange={setViewMode}
            layoutId="area-view-mode"
            ariaLabel="Mode area plot"
          />
        }
      />

      <div className="apple-surface rounded-[22px] p-4 sm:p-6 space-y-5">
        <EChartBox option={option} height={360} />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {paymentTotals.map((pt) => (
            <div key={pt.key} className="apple-inset rounded-2xl px-3.5 py-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: pt.color }} />
                <span className="truncate">{pt.label}</span>
              </div>
              <p className="mt-1.5 font-mono text-base font-bold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                {formatDecimal(pt.share, 1)}%
              </p>
              <p className="font-mono text-[11px] tabular-nums text-[#6E6E73] dark:text-[#98989D]">
                {formatBRL(pt.total, true)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
