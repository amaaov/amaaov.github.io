export const FRACTION_DIGITS = 2;
const numberFormat = new Intl.NumberFormat("en", { maximumFractionDigits: FRACTION_DIGITS });

export const formatNumber = numberFormat.format;

export function formatQuantity(value, unit = "") {
  const magnitude = value > 0 && value < 0.01 ? "<0.01" : formatNumber(value);
  return magnitude + unit;
}

export function formatPercent(share) {
  return formatQuantity(share * 100, "%");
}
