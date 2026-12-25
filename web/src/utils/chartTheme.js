export const SERIES_PALETTE = {
  primary: '#0F766E',   // Deep Teal
  secondary: '#2563EB', // Editorial Cobalt
  amber: '#D97706',     // Highlight / Black Friday / MA-30
  rose: '#DC2626',      // Polyfit / Negative review
  violet: '#7C3AED',    // Category / MA-14
  emerald: '#059669',   // Positive review / Linear fit
  slate: '#64748B',
};

export const CATEGORY_COLORS = [
  '#0F766E', // Bed Bath Table
  '#2563EB', // Health & Beauty
  '#D97706', // Sports & Leisure
  '#7C3AED', // Furniture & Decor
  '#E11D48', // Computers & Accessories
];

export function getChartTokens(isDark) {
  return {
    textPrimary: isDark ? '#F1F5F9' : '#0F172A',
    textMuted: isDark ? '#94A3B8' : '#475569',
    axisLine: isDark ? '#334155' : '#CBD5E1',
    splitLine: isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)',
    tooltipBg: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.97)',
    tooltipBorder: isDark ? '#334155' : '#E2E8F0',
    surfaceCard: isDark ? '#111827' : '#FFFFFF',
    mapEmpty: isDark ? '#1E293B' : '#E2E8F0',
    mapBorder: isDark ? '#0F172A' : '#FFFFFF',
    rawLine: isDark ? 'rgba(148, 163, 184, 0.45)' : 'rgba(100, 116, 139, 0.42)',
  };
}

export function baseTooltip(tokens) {
  return {
    backgroundColor: tokens.tooltipBg,
    borderColor: tokens.tooltipBorder,
    borderWidth: 1,
    padding: [10, 12],
    textStyle: {
      color: tokens.textPrimary,
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontSize: 12,
    },
    extraCssText: 'border-radius: 10px; box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.14);',
  };
}
