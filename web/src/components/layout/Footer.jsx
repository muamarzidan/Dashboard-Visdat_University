import { ExternalLink, Database } from 'lucide-react';

import { formatTimestampID } from '../../utils/formatters';

export function Footer({ meta }) {
  return (
    <footer className="mt-20 border-t border-black/[0.06] bg-white/75 dark:border-white/[0.08] dark:bg-[#111113]/80">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              Dashboard Visualisasi Data E-Commerce Olist Brasil
            </p>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
              Tugas Besar UAS CAK4XBB3 Visualisasi Data · Kelompok COD
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#6E6E73] dark:text-[#98989D]">
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Database className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#0A84FF]" />
              Sinkronisasi data: {formatTimestampID(meta?.generated_at)}
            </span>
            <a
              href={meta?.source_url || 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce'}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#0071E3] hover:underline dark:text-[#0A84FF] apple-press"
            >
              Dataset Olist (Kaggle)
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
