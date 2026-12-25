# Analisis Data E-Commerce Olist Brasil (`analysis/`)

Folder ini berisi pipeline analisis data (EDA, pembersihan data, pemodelan tren, analisis geospasial, analisis teks ulasan, serta export JSON) pada branch `analysis`.

## Struktur Folder
```text
analysis/
├── data/
│   └── olist_dataset.zip              
├── olist_ecommerce_analysis.ipynb     
└── read.md                            
```

## Prasyarat Python
Pastikan Python 3.9+ dan pustaka ini sudah terpasang:
```bash
pip install pandas numpy matplotlib jupyter
```

## Cara Menjalankan Notebook
1. Buka `analysis/olist_ecommerce_analysis.ipynb` menggunakan VS Code, JupyterLab, atau Jupyter Notebook.
2. Pilih **Run All**. Notebook akan otomatis membaca 8 file CSV langsung dari `analysis/data/olist_dataset.zip` tanpa perlu mengunduh atau mengekstrak dataset secara manual.
3. Seluruh hasil olahan otomatis diekspor ke `web/public/data/` sesuai skema pada `docs/DATA_CONTRACT.md`.

## Daftar Output JSON (`web/public/data/`)
| File | Isi Utama |
| --- | --- |
| `summary.json` | Ringkasan mode bersih (`2017–2018`) & mentah (`2016–2018`) serta catatan pembersihan *boundary trap*. |
| `time_series.json` | Deret waktu harian/bulanan, *Moving Average* (7/14/30 hari), *Polynomial Fit* (Deg 1–3 + R²), kumulatif, & metode pembayaran. |
| `categories_ts.json` | *Multiple time series* bulanan Top 5 kategori produk (*items* & *GMV*). |
| `calendar_heatmap.json` | Matriks transaksi harian 2017–2018, puncak *Black Friday*, dan pola hari kerja vs akhir pekan. |
| `geospatial_brazil.json` | Agregasi metrik untuk 27 negara bagian Brasil (`UF`) + 20 *frame* animasi bulanan. |
| `reviews_wordcloud.json` | Distribusi skor bintang (1–5★) dan 75 kata kunci teratas ulasan Positif vs Negatif beserta terjemahan Bahasa Indonesia. |
