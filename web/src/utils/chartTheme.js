export const SERIES_PALETTE = {
  primary: '#0071E3',   // Apple System Blue
  teal: '#0D9488',      // Balanced Teal
  secondary: '#0A84FF', // Bright Blue
  amber: '#F59E0B',     // Apple System Orange / Highlight
  rose: '#FF3B30',      // Apple System Red
  violet: '#5856D6',    // Apple System Indigo
  emerald: '#28A745',   // Apple System Green
  slate: '#8E8E93',     // Apple System Gray
};

export const CATEGORY_COLORS = [
  '#0071E3', // Bed Bath Table
  '#0D9488', // Health & Beauty
  '#FF9500', // Sports & Leisure
  '#5856D6', // Furniture & Decor
  '#FF2D55', // Computers & Accessories
];

export function getChartTokens(isDark) {
  return {
    textPrimary: isDark ? '#F5F5F7' : '#1D1D1F',
    textMuted: isDark ? '#98989D' : '#6E6E73',
    axisLine: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 0, 0, 0.12)',
    splitLine: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
    tooltipBg: isDark ? 'rgba(28, 28, 30, 0.88)' : 'rgba(255, 255, 255, 0.90)',
    tooltipBorder: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 0, 0, 0.08)',
    surfaceCard: isDark ? '#161618' : '#FFFFFF',
    mapEmpty: isDark ? '#242428' : '#E8E8ED',
    mapBorder: isDark ? '#161618' : '#FFFFFF',
    rawLine: isDark ? 'rgba(152, 152, 157, 0.42)' : 'rgba(110, 110, 115, 0.38)',
    peakBg: isDark ? 'rgba(255, 159, 10, 0.24)' : '#FEF3C7',
    peakBorder: isDark ? '#FF9F0A' : '#F59E0B',
    peakText: isDark ? '#FFE082' : '#78350F',
    peakDot: isDark ? '#FF9F0A' : '#D97706',
  };
}

export function baseTooltip(tokens) {
  return {
    backgroundColor: tokens.tooltipBg,
    borderColor: tokens.tooltipBorder,
    borderWidth: 1,
    padding: [10, 13],
    textStyle: {
      color: tokens.textPrimary,
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Plus Jakarta Sans", sans-serif',
      fontSize: 12,
    },
    extraCssText:
      'border-radius: 14px; backdrop-filter: blur(18px) saturate(180%); -webkit-backdrop-filter: blur(18px) saturate(180%); box-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.18);',
  };
}
