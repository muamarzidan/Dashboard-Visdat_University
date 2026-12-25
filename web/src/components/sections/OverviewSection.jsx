import { motion, AnimatePresence } from 'motion/react';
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
      accent: 'text-[#0071E3] dark:text-[#0A84FF]',
      iconBg: 'bg-[#0071E3]/10 dark:bg-[#0A84FF]/15',
    },
    {
      label: 'Total GMV (Harga + Ongkir)',
      value: formatBRL(kpi.total_gmv, true),
      sub: `Rata-rata ${formatBRL(kpi.avg_order_value)} / order`,
      icon: Wallet,
      accent: 'text-[#0D9488] dark:text-[#40C8E0]',
      iconBg: 'bg-[#0D9488]/10 dark:bg-[#40C8E0]/15',
    },
    {
      label: 'Rata-rata Pengiriman',
      value: `${formatDecimal(kpi.avg_delivery_days, 1)} hari`,
      sub: `${formatDecimal(kpi.on_time_rate_pct, 1)}% tiba sesuai estimasi`,
      icon: Truck,
      accent: 'text-[#D97706] dark:text-[#FF9F0A]',
      iconBg: 'bg-[#F59E0B]/12 dark:bg-[#FF9F0A]/15',
    },
    {
      label: 'Skor Ulasan Pelanggan',
      value: `${formatDecimal(kpi.avg_review_score, 2)} / 5`,
      sub: `${formatInt(kpi.total_reviews_with_text)} komentar teks`,
      icon: Star,
      accent: 'text-[#059669] dark:text-[#30D158]',
      iconBg: 'bg-[#059669]/10 dark:bg-[#30D158]/15',
    },
    {
      label: 'Jangkauan Wilayah',
      value: `${kpi.total_states} State`,
      sub: `${formatInt(kpi.unique_sellers)} penjual · ${formatInt(kpi.unique_customers)} pelanggan`,
      icon: MapPin,
      accent: 'text-[#5856D6] dark:text-[#7D7AFF]',
      iconBg: 'bg-[#5856D6]/10 dark:bg-[#7D7AFF]/15',
    },
  ];

  return (
    <section id="overview" className="scroll-mt-24 space-y-6">
      <div className="space-y-3">
        <h1 className="apple-display font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
          Analisis Transaksi &amp; Tren E-Commerce Olist Brasil
        </h1>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-3xl text-sm sm:text-[15px] leading-[1.55] text-[#6E6E73] dark:text-[#98989D]">
            Eksplorasi deret waktu, penghalusan tren (<em>Moving Average</em> &amp; <em>Polynomial Fitting</em>),
            sebaran geospasial 27 negara bagian Brasil, dan sentimen ulasan pelanggan berbasis data transaksi nyata
            Olist periode <strong className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{periodLabel}</strong>.
          </p>

          <div className="inline-flex items-center gap-2 self-start lg:self-end rounded-full apple-surface px-3.5 py-1.5 text-xs text-[#6E6E73] dark:text-[#98989D]">
            <span
              className={`h-2 w-2 rounded-full ${
                periodMode === 'clean' ? 'bg-[#28CD41]' : 'bg-[#FF9F0A]'
              }`}
            />
            <span>
              Mode aktif:{' '}
              <strong className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {periodMode === 'clean' ? 'Periode Penuh (20 Bulan)' : 'Semua Data Mentah (2016–18)'}
              </strong>
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {periodMode === 'raw' && (
          <motion.div
            key="raw-warning"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
            className="rounded-2xl border border-[#F59E0B]/35 bg-[#FEF3C7]/75 px-4 py-3.5 text-sm text-[#78350F] dark:border-[#FF9F0A]/30 dark:bg-[#FF9F0A]/12 dark:text-[#FDE68A] flex items-start gap-3"
          >
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-[#D97706] dark:text-[#FF9F0A]" />
            <p className="leading-relaxed">
              <strong>Catatan Mode Data Mentah:</strong> Rentang Sep–Des 2016 hanya memuat{' '}
              <span className="font-mono font-semibold tabular-nums">{formatInt(notes.excluded_2016_orders)}</span> order (Nov 2016 kosong)
              dan Sep–Okt 2018 hanya{' '}
              <span className="font-mono font-semibold tabular-nums">{formatInt(notes.excluded_2018_tail_orders)}</span> order karena
              pemotongan periode pencatatan dataset. Perhatikan bagaimana ujung kurva <em>Moving Average</em> &amp;{' '}
              <em>Polynomial Fit</em> turun tajam dibanding mode bersih <strong>2017–2018</strong>.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="apple-surface rounded-[20px] p-4 sm:p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium apple-micro text-[#6E6E73] dark:text-[#98989D]">
                  {card.label}
                </span>
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${card.iconBg}`}>
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${card.accent}`} />
                </span>
              </div>
              <motion.p
                key={`${card.label}-${periodMode}`}
                initial={{ opacity: 0.55 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.22 }}
                className="mt-3 font-mono text-[22px] font-bold tracking-[-0.02em] tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]"
              >
                {card.value}
              </motion.p>
              <p className="mt-1.5 text-xs text-[#6E6E73] dark:text-[#98989D] leading-snug">
                {card.sub}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
