import { ShoppingBag, Wallet, Truck, Star, MapPin, AlertTriangle } from 'lucide-react';
import { formatInt, formatBRL, formatDecimal } from '../../utils/formatters';

export function OverviewSection({ summary, periodMode }) {
  const kpi = summary.kpi[periodMode];
  const notes = summary.cleaning_notes;
  const periodLabel =
    periodMode === 'clean' ? notes.clean_period_label : notes.raw_period_label;

  const cards = [
    {
      label: 'Total Pesanan',
      value: formatInt(kpi.total_orders),
      sub: `${formatInt(kpi.delivered_orders)} terkirim (${formatDecimal((kpi.delivered_orders / kpi.total_orders) * 100, 1)}%)`,
      icon: ShoppingBag,
      accent: 'text-teal-700 dark:text-teal-400',
    },
    {
      label: 'Total GMV (Harga + Ongkir)',
      value: formatBRL(kpi.total_gmv, true),
      sub: `Rata-rata ${formatBRL(kpi.avg_order_value)} / order`,
      icon: Wallet,
      accent: 'text-blue-700 dark:text-blue-400',
    },
    {
      label: 'Rata-rata Pengiriman',
      value: `${formatDecimal(kpi.avg_delivery_days, 1)} hari`,
      sub: `${formatDecimal(kpi.on_time_rate_pct, 1)}% tiba sesuai estimasi`,
      icon: Truck,
      accent: 'text-amber-700 dark:text-amber-400',
    },
    {
      label: 'Skor Ulasan Pelanggan',
      value: `${formatDecimal(kpi.avg_review_score, 2)} / 5`,
      sub: `${formatInt(kpi.total_reviews_with_text)} komentar teks`,
      icon: Star,
      accent: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: 'Jangkauan Wilayah',
      value: `${kpi.total_states} State`,
      sub: `${formatInt(kpi.unique_sellers)} penjual · ${formatInt(kpi.unique_customers)} pelanggan`,
      icon: MapPin,
      accent: 'text-violet-700 dark:text-violet-400',
    },
  ];

  return (
    <section id="overview" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-[-0.025em] text-slate-900 dark:text-white leading-tight">
            Analisis Transaksi &amp; Tren E-Commerce Olist Brasil
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Eksplorasi deret waktu, penghalusan tren (<em>Moving Average</em> &amp; <em>Polynomial Fitting</em>),
            sebaran geospasial 27 negara bagian Brasil, dan sentimen ulasan pelanggan berbasis data transaksi nyata
            Olist periode <strong className="font-semibold text-slate-900 dark:text-slate-100">{periodLabel}</strong>.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start lg:self-end rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>
            Mode aktif:{' '}
            <strong className="font-semibold text-slate-900 dark:text-white">
              {periodMode === 'clean' ? 'Periode Penuh (20 Bulan Utuh)' : 'Semua Data Mentah (2016–2018)'}
            </strong>
          </span>
        </div>
      </div>

      {periodMode === 'raw' && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/35 dark:text-amber-100 flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <p>
            <strong>Catatan Mode Data Mentah:</strong> Rentang Sep–Des 2016 hanya memuat{' '}
            <span className="font-mono font-semibold">{formatInt(notes.excluded_2016_orders)}</span> order (Nov 2016 kosong)
            dan Sep–Okt 2018 hanya{' '}
            <span className="font-mono font-semibold">{formatInt(notes.excluded_2018_tail_orders)}</span> order karena
            pemotongan periode pencatatan dataset. Perhatikan bagaimana ujung kurva <em>Moving Average</em> &amp;{' '}
            <em>Polynomial Fit</em> turun tajam dibanding mode bersih <strong>2017–2018</strong>.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/90"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 shrink-0 ${card.accent}`} />
              </div>
              <p className="mt-2.5 font-mono text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-snug">
                {card.sub}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
