const idNumber = new Intl.NumberFormat('id-ID');
const idDecimal1 = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const idDecimal2 = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const MONTH_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export function formatInt(value) {
  if (value == null || Number.isNaN(value)) return '–';
  return idNumber.format(Math.round(value));
}

export function formatDecimal(value, digits = 1) {
  if (value == null || Number.isNaN(value)) return '–';
  return digits === 2 ? idDecimal2.format(value) : idDecimal1.format(value);
}

export function formatBRL(value, compact = false) {
  if (value == null || Number.isNaN(value)) return '–';
  if (compact) {
    if (Math.abs(value) >= 1_000_000) {
      return `R$ ${idDecimal2.format(value / 1_000_000)} Jt`;
    }
    if (Math.abs(value) >= 1_000) {
      return `R$ ${idDecimal1.format(value / 1_000)} Rb`;
    }
  }
  return `R$ ${idNumber.format(Math.round(value))}`;
}

export function formatMonthID(ym) {
  if (!ym || !ym.includes('-')) return ym || '';
  const [year, monthStr] = ym.split('-');
  const idx = Number(monthStr) - 1;
  return `${MONTH_SHORT_ID[idx] || monthStr} ${year}`;
}

export function formatDateID(isoDate) {
  if (!isoDate || !isoDate.includes('-')) return isoDate || '';
  const [year, monthStr, day] = isoDate.split('-');
  const idx = Number(monthStr) - 1;
  return `${Number(day)} ${MONTH_SHORT_ID[idx] || monthStr} ${year}`;
}

export function formatTimestampID(isoString) {
  if (!isoString) return '–';
  try {
    const dt = new Date(isoString);
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(dt);
  } catch {
    return isoString;
  }
}
