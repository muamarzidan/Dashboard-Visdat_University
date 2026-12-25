import { ExternalLink, Database } from 'lucide-react';

import { formatTimestampID } from '../../utils/formatters';


export function Footer({ meta }) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Dashboard Visualisasi Data E-Commerce Olist Brasil
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tugas Besar UAS CAK4XBB3 Visualisasi Data - S1 Informatika · Frontend Vite + React + Apache ECharts
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Database className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              Sinkronisasi data: {formatTimestampID(meta?.generated_at)}
            </span>
            <a
              href={meta?.source_url || 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce'}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline dark:text-teal-400"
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
