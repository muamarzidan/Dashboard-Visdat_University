import { useMemo, useState } from 'react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
// import { InsightCallout } from '../common/InsightCallout';
import { SERIES_PALETTE, baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatBRL, formatDecimal, formatInt, formatMonthID } from '../../utils/formatters';


const PAYMENT_META = [
  { key: 'credit_card', label: 'Kartu Kredit', color: '#0F766E' },
  { key: 'boleto', label: 'Boleto (Transfer Brasil)', color: '#2563EB' },
  { key: 'voucher', label: 'Voucher', color: '#D97706' },
  { key: 'debit_card', label: 'Kartu Debit', color: '#7C3AED' },
];

export function AreaPaymentSection({ timeSeries, periodMode, isDark }) {
  const [viewMode, setViewMode] = useState('stacked'); // 'stacked' | 'cumulative_gmv' | 'cumulative_orders'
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
        animationDuration: 450,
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
                    <strong style="font-family:JetBrains Mono,monospace;">${formatBRL(p.value)}</strong>
                  </div>`
              )
              .join('');
            return `<div style="font-weight:700;margin-bottom:4px;">${formatMonthID(params[0].axisValue)}</div>
              ${rows}
              <div style="border-top:1px solid ${tokens.tooltipBorder};margin-top:6px;padding-top:6px;display:flex;justify-content:space-between;">
                <span>Total Pembayaran</span>
                <strong style="font-family:JetBrains Mono,monospace;">${formatBRL(total)}</strong>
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
            formatter: (v) => (v >= 1_000_000 ? `R$ ${(v / 1_000_000).toFixed(1)}Jt` : `R$ ${Math.round(v / 1_000)}Rb`),
          },
        },
        series: PAYMENT_META.map((pm) => ({
          name: pm.label,
          type: 'line',
          stack: 'payments',
          smooth: 0.2,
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
    const color = isGmv ? SERIES_PALETTE.primary : SERIES_PALETTE.secondary;

    return {
      animationDuration: 450,
      tooltip: {
        ...baseTooltip(tokens),
        trigger: 'axis',
        formatter: (params) => {
          const p = params?.[0];
          if (!p) return '';
          return `<div style="font-weight:700;margin-bottom:4px;">${formatMonthID(p.axisValue)}</div>
            <div>${p.marker}${p.seriesName}: <strong style="font-family:JetBrains Mono,monospace;">${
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
            isGmv
              ? `R$ ${(v / 1_000_000).toFixed(0)}Jt`
              : `${Math.round(v / 1_000)}Rb`,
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
                { offset: 0, color: isGmv ? 'rgba(15, 118, 110, 0.38)' : 'rgba(37, 99, 235, 0.38)' },
                { offset: 1, color: 'rgba(15, 118, 110, 0.02)' },
              ],
            },
          },
          data: dataSeries,
        },
      ],
    };
  }, [monthly, viewMode, tokens]);

  return (
    <section className="space-y-4">
      <SectionHeader
        id="area"
        title="Area Plot: Akumulasi Volume & Komposisi Metode Pembayaran"
        badge="Wajib Rubrik · Plot 2"
        description="Menekankan pertumbuhan volume nilai transaksi kumulatif dan kontribusi tiap metode pembayaran sepanjang periode."
        rightSlot={
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900">
            {[
              { key: 'stacked', label: 'Stacked Pembayaran' },
              { key: 'cumulative_gmv', label: 'Akumulasi GMV' },
              { key: 'cumulative_orders', label: 'Akumulasi Order' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setViewMode(tab.key)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === tab.key
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 space-y-5">
        <EChartBox option={option} height={360} />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {paymentTotals.map((pt) => (
            <div
              key={pt.key}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/50"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: pt.color }} />
                <span className="truncate">{pt.label}</span>
              </div>
              <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
                {formatDecimal(pt.share, 1)}%
              </p>
              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {formatBRL(pt.total, true)}
              </p>
            </div>
          ))}
        </div>

        {/* <InsightCallout title="Dominasi Kartu Kredit & Peran Boleto di Pasar Brasil">
          <strong>Kartu Kredit</strong> mendominasi sekitar{' '}
          <strong className="font-mono">{formatDecimal(paymentTotals[0]?.share, 1)}%</strong> total nilai transaksi
          (didukung kebiasaan cicilan di Brasil), disusul <strong>Boleto Bancário</strong> (
          <strong className="font-mono">{formatDecimal(paymentTotals[1]?.share, 1)}%</strong>) sebagai metode transfer
          tunai populer bagi pembeli tanpa kartu kredit.
        </InsightCallout> */}
      </div>
    </section>
  );
}
