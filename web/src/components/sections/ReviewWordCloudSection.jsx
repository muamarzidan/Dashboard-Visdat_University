import { useMemo, useState } from 'react';
import { motion } from 'motion/react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
import { SegmentedControl } from '../common/SegmentedControl';
import { baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatDecimal, formatInt } from '../../utils/formatters';

const POSITIVE_COLORS = ['#0071E3', '#0D9488', '#059669', '#0A84FF', '#5856D6', '#14B8A6'];
const NEGATIVE_COLORS = ['#FF3B30', '#E11D48', '#F59E0B', '#D70015', '#EA580C', '#9F1239'];

export function ReviewWordCloudSection({ reviews, isDark }) {
  const [sentiment, setSentiment] = useState('positive');
  const tokens = useMemo(() => getChartTokens(isDark), [isDark]);

  const words = reviews[sentiment] || [];
  const meta = reviews.meta;

  const sentimentOptions = useMemo(
    () => [
      {
        key: 'positive',
        label: `Positif 4–5★ (${formatInt(meta.positive_with_message)})`,
        activeTextClass: 'text-[#059669] dark:text-[#30D158]',
      },
      {
        key: 'negative',
        label: `Negatif 1–2★ (${formatInt(meta.negative_with_message)})`,
        activeTextClass: 'text-[#D70015] dark:text-[#FF453A]',
      },
    ],
    [meta.positive_with_message, meta.negative_with_message]
  );

  const cloudOption = useMemo(() => {
    const palette = sentiment === 'positive' ? POSITIVE_COLORS : NEGATIVE_COLORS;

    return {
      tooltip: {
        ...baseTooltip(tokens),
        formatter: (params) => {
          const item = params.data;
          if (!item) return '';
          return `<div style="font-weight:700;font-size:13px;">"${item.name}"</div>
            <div style="margin-top:3px;color:${tokens.textMuted};">Arti (ID): <strong style="color:${tokens.textPrimary};">${item.translation_id}</strong></div>
            <div style="margin-top:3px;">Kemunculan: <strong style="font-family:ui-monospace,SF Mono,JetBrains Mono,monospace;">${formatInt(item.value)} kali</strong></div>`;
        },
      },
      series: [
        {
          type: 'wordCloud',
          shape: 'circle',
          left: 'center',
          top: 'center',
          width: '94%',
          height: '90%',
          sizeRange: [13, 56],
          rotationRange: [-24, 24],
          rotationStep: 12,
          gridSize: 8,
          drawOutOfBound: false,
          layoutAnimation: true,
          textStyle: {
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Plus Jakarta Sans", sans-serif',
            fontWeight: 700,
            color: (params) => palette[params.dataIndex % palette.length],
          },
          emphasis: {
            textStyle: {
              shadowBlur: 10,
              shadowColor: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)',
            },
          },
          data: words,
        },
      ],
    };
  }, [words, sentiment, tokens, isDark]);

  const ratingBars = useMemo(() => {
    const dist = meta.score_distribution || {};
    const total = meta.total_reviews || 1;
    return [5, 4, 3, 2, 1].map((star) => {
      const count = dist[String(star)] || 0;
      return { star, count, pct: (count / total) * 100 };
    });
  }, [meta]);

  return (
    <section className="space-y-3">
      <SectionHeader
        id="reviews"
        title="Visualisasi Teks: WordCloud Ulasan Pelanggan (Portugis → ID)"
        rightSlot={
          <SegmentedControl
            options={sentimentOptions}
            value={sentiment}
            onChange={setSentiment}
            layoutId="reviews-sentiment"
            ariaLabel="Sentimen ulasan pelanggan"
          />
        }
      />

      <div className="apple-surface rounded-[22px] p-4 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 apple-inset rounded-2xl p-2">
            <EChartBox option={cloudOption} height={380} />
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                Top 8 Kata Kunci ({sentiment === 'positive' ? 'Ulasan Positif' : 'Ulasan Negatif'})
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {words.slice(0, 8).map((w) => (
                  <div key={w.name} className="apple-inset rounded-xl px-3 py-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {w.name}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#6E6E73] dark:text-[#98989D] tabular-nums">
                        {formatInt(w.value)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[#6E6E73] dark:text-[#98989D]">
                      {w.translation_id}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                Distribusi Rating ({formatInt(meta.total_reviews)} Total Review)
              </h3>
              <div className="space-y-2">
                {ratingBars.map((rb) => (
                  <div key={rb.star} className="flex items-center gap-2.5 text-xs">
                    <span className="w-8 font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {rb.star}★
                    </span>
                    <div className="h-2 flex-1 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${rb.pct}%` }}
                        transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
                        className="h-full rounded-full"
                        style={{
                          backgroundColor:
                            rb.star >= 4 ? '#0071E3' : rb.star === 3 ? '#F59E0B' : '#FF3B30',
                        }}
                      />
                    </div>
                    <span className="w-12 text-right font-mono text-[11px] text-[#6E6E73] dark:text-[#98989D] tabular-nums">
                      {formatDecimal(rb.pct, 1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
