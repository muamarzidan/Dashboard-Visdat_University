// import { CheckCircle2, ExternalLink, FileJson, Layers } from 'lucide-react';
// import { SectionHeader } from '../common/SectionHeader';
// import { formatInt, formatTimestampID } from '../../utils/formatters';

// const CONTRACT_FILES = [
//   { file: 'summary.json', desc: 'KPI periode bersih & mentah + metadata cleaning' },
//   { file: 'time_series.json', desc: 'Harian/Bulanan, MA 7/14/30 (NaN), Polyfit Deg 1–3, & Pembayaran' },
//   { file: 'categories_ts.json', desc: 'Multiple Time Series Top 5 kategori (Direct Labeling)' },
//   { file: 'calendar_heatmap.json', desc: 'Matriks harian 2017–2018 & pola weekday/weekend' },
//   { file: 'geospatial_brazil.json', desc: 'Agregasi 27 state Brasil + 20 frame animasi bulanan' },
//   { file: 'reviews_wordcloud.json', desc: 'Frekuensi kata Positif vs Negatif + kamus ID' },
// ];

// export function MethodologySection({ summary }) {
//   const { meta, cleaning_notes: notes } = summary;

//   return (
//     <section className="space-y-4">
//       <SectionHeader
//         id="methodology"
//         title="Metodologi, Kebijakan Cleaning Data & Kontrak Integrasi"
//         badge="Transparansi Data & Arsitektur"
//         description="Dokumentasi sumber data nyata, alasan pembersihan periode ujung, serta status integrasi kontrak JSON/CSV antara tim Analisis Data dan Frontend."
//       />

//       <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
//         <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 space-y-4">
//           <div className="flex items-center gap-2 text-slate-900 dark:text-white">
//             <Layers className="h-4 w-4 text-teal-700 dark:text-teal-400" />
//             <h3 className="text-base font-bold">Sumber Data &amp; Pembersihan Periode</h3>
//           </div>

//           <dl className="space-y-3 text-sm">
//             <div>
//               <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
//                 Dataset Resmi
//               </dt>
//               <dd className="mt-0.5 text-slate-800 dark:text-slate-200">
//                 {meta.dataset_name}{' '}
//                 <a
//                   href={meta.source_url}
//                   target="_blank"
//                   rel="noreferrer"
//                   className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline dark:text-teal-400"
//                 >
//                   (Kaggle)
//                   <ExternalLink className="h-3.5 w-3.5" />
//                 </a>
//               </dd>
//             </div>

//             <div>
//               <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
//                 Penanganan Bulan Terpotong (Boundary Trap)
//               </dt>
//               <dd className="mt-0.5 leading-relaxed text-slate-600 dark:text-slate-300">
//                 Dari total <strong className="font-mono">{formatInt(notes.raw_total_orders)}</strong> order mentah,
//                 terdapat <strong className="font-mono">{formatInt(notes.excluded_2016_orders)}</strong> order di
//                 Sep–Des 2016 (Nov 2016 kosong) dan{' '}
//                 <strong className="font-mono">{formatInt(notes.excluded_2018_tail_orders)}</strong> order di Sep–Okt
//                 2018 akibat batas waktu pengambilan data. Secara bawaan dashboard memakai{' '}
//                 <strong>20 bulan penuh ({notes.clean_period_label})</strong> agar analisis{' '}
//                 <em>Moving Average</em> dan <em>Polynomial Fit</em> akurat, sementara mode{' '}
//                 <strong>Mentah ({notes.raw_period_label})</strong> tetap tersedia di bilah navigasi atas untuk
//                 perbandingan transparan.
//               </dd>
//             </div>

//             <div>
//               <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
//                 Definisi Metrik Finansial &amp; Logistik
//               </dt>
//               <dd className="mt-0.5 leading-relaxed text-slate-600 dark:text-slate-300">
//                 GMV dihitung dari penjumlahan <code>price + freight_value</code> per pesanan dalam Real Brasil
//                 (<code>BRL / R$</code>). Lama pengiriman dihitung dari selisih{' '}
//                 <code>order_delivered_customer_date - order_purchase_timestamp</code> khusus order berstatus{' '}
//                 <code>delivered</code>.
//               </dd>
//             </div>
//           </dl>
//         </div>

//         <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 space-y-4">
//           <div className="flex items-center justify-between gap-2">
//             <div className="flex items-center gap-2 text-slate-900 dark:text-white">
//               <FileJson className="h-4 w-4 text-teal-700 dark:text-teal-400" />
//               <h3 className="text-base font-bold">Status Kontrak Data (`web/public/data/`)</h3>
//             </div>
//             <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-300">
//               <CheckCircle2 className="h-3 w-3" />
//               6/6 Terverifikasi
//             </span>
//           </div>

//           <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
//             Frontend membaca file JSON hasil olahan Python secara statis (mendukung juga utilitas{' '}
//             <code>loadCleanedCsv()</code> bila tim analisis mengekspor CSV bersih). Pembaruan terakhir:{' '}
//             <strong className="font-mono text-slate-800 dark:text-slate-200">
//               {formatTimestampID(meta.generated_at)}
//             </strong>{' '}
//             melalui <code>{meta.generator}</code>.
//           </p>

//           <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
//             {CONTRACT_FILES.map((item) => (
//               <li key={item.file} className="px-3.5 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
//                 <code className="font-mono text-xs font-semibold text-teal-800 dark:text-teal-300">
//                   {item.file}
//                 </code>
//                 <span className="text-xs text-slate-600 dark:text-slate-400">{item.desc}</span>
//               </li>
//             ))}
//           </ul>
//         </div>
//       </div>
//     </section>
//   );
// }
