import Papa from 'papaparse';


const DATA_FILES = {
  summary: '/data/summary.json',
  timeSeries: '/data/time_series.json',
  categories: '/data/categories_ts.json',
  calendar: '/data/calendar_heatmap.json',
  geospatial: '/data/geospatial_brazil.json',
  reviews: '/data/reviews_wordcloud.json',
  brazilGeo: '/geo/brazil-states.geojson',
};

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Gagal memuat ${url} (HTTP ${res.status})`);
  }

  return res.json();
}

export async function loadDashboardData() {
  const entries = Object.entries(DATA_FILES);
  const results = await Promise.all(
    entries.map(async ([key, url]) => [key, await fetchJson(url)])
  );

  return Object.fromEntries(results);
}

export async function loadCleanedCsv(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Gagal memuat CSV ${url} (HTTP ${res.status})`);
  }

  const csvText = await res.text();
  return new Promise((resolve, reject) => {
    Papa.parse(csvText, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (parsed) => resolve(parsed.data),
      error: (err) => reject(err),
    });
  });
}
