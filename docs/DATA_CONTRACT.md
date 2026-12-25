# Data Contract: Pipeline Analisis (`analysis/`) → Frontend (`web/`)

Dokumen ini menetapkan kontrak struktur data antara **Tim Analisis Data (Python / Jupyter Notebook)** dan **Tim Frontend (`web/`)**. Selama output yang diekspor mengikuti skema di bawah ini, pembaruan analisis otomatis tampil di dashboard tanpa perlu mengubah kode React.

Lokasi file output: `Code/web/public/data/`

---

## Prinsip Umum
1. **100% Data Nyata**: Dilarang menggunakan data dummy atau sintetis. Semua angka berasal dari dataset resmi [Olist Brazilian E-Commerce](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce).
2. **Dua Mode Periode**:
   - `clean`: **2017-01-01 s/d 2018-08-31** (20 bulan penuh yang kontinu, menghilangkan bulan ujung yang terpotong pada 2016-09..12 dan 2018-09..10 agar *Moving Average* & *Polynomial Fit* tidak bias).
   - `raw`: **2016-09-04 s/d 2018-10-17** (seluruh rentang mentah sebagai pembanding transparan).
3. **Nilai `NaN` / Kosong**: Pada JSON, nilai `NaN` dari *rolling window* Moving Average **wajib diserialisasi sebagai `null`** (bukan string `"NaN"`, karena tidak valid menurut spesifikasi JSON).
4. **Dukungan Export CSV Bersih (Opsional)**: Frontend juga menyediakan helper `loadCleanedCsv(path)` di `web/src/services/dataLoader.js` menggunakan `papaparse` jika tim analisis ingin melampirkan tabel CSV ringkas tambahan.

---

## Daftar 6 File Kontrak JSON

### 1. `summary.json`
Ringkasan KPI, metadata dataset, dan statistik pembersihan data.

```json
{
  "meta": {
    "dataset_name": "Brazilian E-Commerce Public Dataset by Olist",
    "source_url": "https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce",
    "generated_at": "2026-12-25T06:50:00Z",
    "generator": "scripts/generate_web_data.py",
    "currency": "BRL"
  },
  "cleaning_notes": {
    "raw_total_orders": 99441,
    "delivered_orders": 96478,
    "excluded_boundary_orders": 349,
    "excluded_2016_orders": 329,
    "excluded_2018_tail_orders": 20,
    "clean_period_label": "Jan 2017 – Agu 2018",
    "raw_period_label": "Sep 2016 – Okt 2018"
  },
  "kpi": {
    "clean": {
      "total_orders": 99092,
      "delivered_orders": 96200,
      "total_gmv": 15400000.0,
      "avg_order_value": 155.4,
      "avg_delivery_days": 12.5,
      "on_time_rate_pct": 91.9,
      "avg_review_score": 4.09,
      "unique_customers": 95800,
      "unique_sellers": 3095,
      "total_states": 27,
      "total_reviews_with_text": 40800
    },
    "raw": { "...": "struktur identik untuk seluruh rentang 2016–2018" }
  }
}
```

---

### 2. `time_series.json`
Data deret waktu untuk **Line Plot**, **Moving Average**, **Fitting Model (`numpy.polyfit`)**, **Cumulative Area**, dan **Stacked Area Metode Pembayaran**.

```json
{
  "clean": {
    "daily": {
      "dates": ["2017-01-05", "2017-01-06"],
      "orders": [32, 4],
      "gmv": [721.5, 916.38],
      "cumulative_orders": [32, 36],
      "cumulative_gmv": [721.5, 1637.88],
      "ma": {
        "orders": { "7": [null, "..."], "14": [null, "..."], "30": [null, "..."] },
        "gmv": { "7": [null, "..."], "14": [null, "..."], "30": [null, "..."] },
        "nan_counts": { "7": 6, "14": 13, "30": 29 }
      },
      "fits": {
        "orders": {
          "linear": { "values": ["..."], "r2": 0.42, "equation": "y = 0.28x + 71.4" },
          "poly2":  { "values": ["..."], "r2": 0.56, "degree": 2 },
          "poly3":  { "values": ["..."], "r2": 0.58, "degree": 3 }
        },
        "gmv": { "linear": {}, "poly2": {}, "poly3": {} }
      }
    },
    "monthly": {
      "months": ["2017-01", "2017-02"],
      "orders": [800, 1780],
      "gmv": [138488.04, 291908.01],
      "cumulative_orders": [800, 2580],
      "cumulative_gmv": [138488.04, 430396.05],
      "fits": { "orders": { "linear": {}, "poly2": {}, "poly3": {} }, "gmv": {} },
      "payments": {
        "credit_card": [100000, 210000],
        "boleto": [25000, 55000],
        "voucher": [4000, 8000],
        "debit_card": [1200, 2100]
      }
    }
  },
  "raw": { "...": "struktur identik untuk rentang 2016–2018" }
}
```

---

### 3. `categories_ts.json`
Data untuk **Multiple Time Series dengan Direct Labeling** (Top 5 kategori produk).

```json
{
  "clean": {
    "months": ["2017-01", "..."],
    "series": [
      {
        "key": "bed_bath_table",
        "label": "Bed Bath Table",
        "total_items": 11100,
        "total_gmv": 1036000.0,
        "monthly_items": [45, 162, "..."],
        "monthly_gmv": [4200.5, 15400.2, "..."]
      }
    ]
  },
  "raw": { "...": "struktur identik" }
}
```

---

### 4. `calendar_heatmap.json`
Data untuk **Calendar Heatmap (2017 & 2018)** dan pola musiman harian.

```json
{
  "years": {
    "2017": [["2017-01-05", 32, 721.5]],
    "2018": [["2018-01-01", 74, 11400.2]]
  },
  "peak_day": {
    "date": "2017-11-24",
    "orders": 1176,
    "gmv": 179200.5,
    "label": "Black Friday 2017"
  },
  "weekday_pattern": [
    { "day_idx": 0, "day_id": "Senin", "avg_orders": 182.4, "total_orders": 16151 }
  ]
}
```

---

### 5. `geospatial_brazil.json`
Data untuk **Peta Choropleth 27 Negara Bagian Brasil (`UF`) + Animasi Bulanan**.

```json
{
  "states_overall": [
    {
      "uf": "SP",
      "name": "São Paulo",
      "region": "Sudeste",
      "orders": 41580,
      "gmv": 5970000.0,
      "avg_freight": 15.1,
      "avg_delivery_days": 8.7,
      "avg_review_score": 4.17
    }
  ],
  "monthly_frames": [
    {
      "month": "2017-01",
      "states": [
        { "uf": "SP", "orders": 310, "gmv": 48200.5, "avg_delivery_days": 9.1 }
      ]
    }
  ]
}
```

---

### 6. `reviews_wordcloud.json`
Data untuk **WordCloud Ulasan Pelanggan (Positif 4–5★ vs Negatif 1–2★)**.

```json
{
  "meta": {
    "total_reviews": 99224,
    "reviews_with_message": 40977,
    "positive_with_message": 26500,
    "negative_with_message": 10800
  },
  "positive": [
    { "name": "produto", "value": 8420, "translation_id": "produk" },
    { "name": "entrega", "value": 6120, "translation_id": "pengiriman" }
  ],
  "negative": [
    { "name": "produto", "value": 5210, "translation_id": "produk" },
    { "name": "prazo", "value": 2340, "translation_id": "tenggat waktu" }
  ]
}
```
