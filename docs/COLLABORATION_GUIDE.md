# Panduan Kolaborasi Git (2 Orang: Tim Analisis & Tim Web)

Repositori ini menggunakan pola **3 Branch** agar pengerjaan analisis data (Python/Notebook) dan pengembangan tampilan web (React/ECharts) bisa berjalan paralel tanpa konflik.

---

## Pembagian Branch & Folder

| Peran | Branch Kerja | Folder Utama | Aturan |
| --- | --- | --- | --- |
| **Produksi (Vercel)** | `main` | Semua | Jangan commit langsung kecuali merge/PR terverifikasi |
| **Tim Analisis Data** | `analysis` | `analysis/` | Membuat notebook `.ipynb`, eksplorasi, dan memperbarui JSON di `web/public/data/` sesuai `docs/DATA_CONTRACT.md` |
| **Tim Frontend Web** | `web` | `web/`, `docs/`, `scripts/` | Membangun UI dashboard, grafik ECharts, responsivitas, dan konfigurasi deploy Vercel |

---

## Alur Kerja Harian

### Untuk Tim Web (branch `web`)
```bash
git checkout web
git pull origin web
# ... edit file di web/ ...
git add web/
git commit -m "feat(web): tambah visualisasi peta choropleth Brasil"
git push origin web
```
Setelah fitur stabil, buka **Pull Request** di GitHub dari `web` → `main`. Vercel otomatis membuat **Preview URL** di PR sebelum di-merge!

### Untuk Tim Analisis Data (branch `analysis`)
```bash
git checkout analysis
git pull origin analysis
# ... kerjakan notebook di analysis/ ...
# Pastikan export JSON mengikuti docs/DATA_CONTRACT.md
git add analysis/ web/public/data/
git commit -m "feat(analysis): perbarui analisis tren & export JSON terbaru"
git push origin analysis
```
Setelah selesai, buka **Pull Request** dari `analysis` → `main`.

---

## Cara Menguji JSON Hasil Analisis Teman di Web Lokal

1. Pastikan file JSON hasil export notebook sudah berada di `Code/web/public/data/`.
2. Jalankan frontend:
   ```bash
   cd web
   npm run dev
   ```
3. Buka browser dan cek bagian **Metodologi & Status Kontrak Data** di paling bawah dashboard untuk memastikan timestamp dan angka KPI sudah mencerminkan export terbaru.
4. Pastikan **tidak ada error di DevTools Console** (F12 → Console).

---

## Larangan Penting Git
- **JANGAN** commit folder `archive/` atau file mentah `olist_*.csv` (~126 MB) ke GitHub — sudah otomatis diblokir di `.gitignore`.
- **JANGAN** simpan API key atau password di dalam kode; gunakan Environment Variables Vercel bila suatu saat dibutuhkan.
