import { useMemo, useState } from 'react';

import { EChartBox } from '../common/EChartBox';
import { SectionHeader } from '../common/SectionHeader';
// import { InsightCallout } from '../common/InsightCallout';
import { baseTooltip, getChartTokens } from '../../utils/chartTheme';
import { formatDecimal, formatInt } from '../../utils/formatters';


const POSITIVE_COLORS = ['#0F766E', '#0D9488', '#059669', '#2563EB', '#0284C7', '#14B8A6'];
const NEGATIVE_COLORS = ['#DC2626', '#E11D48', '#D97706', '#B91C1C', '#EA580C', '#9F1239'];

export function ReviewWordCloudSection({ reviews, isDark }) {
  const [sentiment, setSentiment] = useState('positive'); // 'positive' | 'negative'
  const tokens = useMemo(() => getChartTokens(isDark), [isDark]);

  const words = reviews[sentiment] || [];
  const meta = reviews.meta;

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
            <div style="margin-top:3px;">Kemunculan: <strong style="font-family:JetBrains Mono,monospace;">${formatInt(item.value)} kali</strong></div>`;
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
          rotationRange: [-30, 30],
          rotationStep: 15,
          gridSize: 8,
          drawOutOfBound: false,
          layoutAnimation: true,
          textStyle: {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontWeight: 700,
            color: (params) => palette[params.dataIndex % palette.length],
          },
          emphasis: {
            textStyle: {
              shadowBlur: 8,
              shadowColor: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.22)',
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
    <section className="space-y-4">
      <SectionHeader
        id="reviews"
        title="Visualisasi Teks: WordCloud Ulasan Pelanggan (Portugis → ID)"
        badge="Materi Minggu 9 · Visualisasi Teks"
        description={`Ekstraksi kata kunci paling dominan dari ${formatInt(meta.reviews_with_message)} komentar ulasan asli setelah pembersihan stopwords Portugis. Arahkan kursor ke kata untuk melihat terjemahan bahasa Indonesia.`}
        rightSlot={
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setSentiment('positive')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                sentiment === 'positive'
                  ? 'bg-white text-emerald-800 shadow-xs dark:bg-slate-800 dark:text-emerald-300'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Positif 4–5★ ({formatInt(meta.positive_with_message)})
            </button>
            <button
              type="button"
              onClick={() => setSentiment('negative')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                sentiment === 'negative'
                  ? 'bg-white text-rose-800 shadow-xs dark:bg-slate-800 dark:text-rose-300'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Negatif 1–2★ ({formatInt(meta.negative_with_message)})
            </button>
          </div>
        }
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 space-y-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 rounded-xl border border-slate-100 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-950/50">
            <EChartBox option={cloudOption} height={380} />
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Top 8 Kata Kunci ({sentiment === 'positive' ? 'Ulasan Positif' : 'Ulasan Negatif'})
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {words.slice(0, 8).map((w) => (
                  <div
                    key={w.name}
                    className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {w.name}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
                        {formatInt(w.value)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-slate-400">
                      {w.translation_id}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Distribusi Rating ({formatInt(meta.total_reviews)} Total Review)
              </h3>
              <div className="space-y-1.5">
                {ratingBars.map((rb) => (
                  <div key={rb.star} className="flex items-center gap-2.5 text-xs">
                    <span className="w-8 font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {rb.star}★
                    </span>
                    <div className="h-2 flex-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${rb.pct}%`,
                          backgroundColor:
                            rb.star >= 4 ? '#0F766E' : rb.star === 3 ? '#D97706' : '#DC2626',
                        }}
                      />
                    </div>
                    <span className="w-12 text-right font-mono text-[11px] text-slate-500 tabular-nums">
                      {formatDecimal(rb.pct, 1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* <InsightCallout title="Faktor Pemicu Kepuasan vs Keluhan Pelanggan">
          Pada ulasan <strong>Positif (4–5★)</strong>, kata <code>prazo</code> (tenggat waktu),{' '}
          <code>antes</code> (lebih awal), <code>rápida</code> (cepat), dan <code>recomendo</code> menunjukkan bahwa
          pengiriman lebih cepat dari estimasi adalah pendorong kepuasan terbesar. Sebaliknya, pada ulasan{' '}
          <strong>Negatif (1–2★)</strong>, keluhan berpusat pada <code>aguardando</code> (masih menunggu),{' '}
          <code>correios</code> (jasa pos), <code>errado</code> (salah barang), <code>defeito</code> (cacat), dan{' '}
          <code>devolução</code> (pengembalian barang).
        </InsightCallout> */}
      </div>
    </section>
  );
}
