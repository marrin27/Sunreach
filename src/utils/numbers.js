/**
 * Shared numeric formatting utilities.
 *
 * This module is the single formatting source for compact counters displayed in
 * feeds, profiles, lists, and sidebars.
 */

const DEFAULT_LOCALE = "es-ES";

/**
 * Compact unit thresholds used by `formatNumber`.
 * @type {Array<Object>}
 */
const COMPACT_UNITS = [
  { value: 1e12, suffix: "T" },
  { value: 1e9, suffix: "B" },
  { value: 1e6, suffix: "M" },
  { value: 1e3, suffix: "K" },
];

/**
 * Formats a number as a compact counter.
 *
 * @param {number|string} value - Numeric value to format.
 * @returns {string} Compact localized number label.
 */
export function formatNumber(value, { locale = DEFAULT_LOCALE } = {}) {
  const numericValue = typeof value === "number" ? value : Number(value);
  const formatter = new Intl.NumberFormat(locale || DEFAULT_LOCALE);

  if (!Number.isFinite(numericValue)) {
    return formatter.format(0);
  }

  const absValue = Math.abs(numericValue);
  if (absValue < 1000) {
    return formatter.format(Math.round(numericValue));
  }

  let unitIndex = COMPACT_UNITS.findIndex((entry) => absValue >= entry.value);
  if (unitIndex < 0) {
    return formatter.format(Math.round(numericValue));
  }

  let unit = COMPACT_UNITS[unitIndex];
  let scaledValue = numericValue / unit.value;

  if (Math.abs(scaledValue) >= 999.5 && unitIndex > 0) {
    unitIndex -= 1;
    unit = COMPACT_UNITS[unitIndex];
    scaledValue = numericValue / unit.value;
  }

  const fractionDigits = Math.abs(scaledValue) < 10 ? 1 : 0;
  const compactFormatter = new Intl.NumberFormat(locale || DEFAULT_LOCALE, {
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  });

  return `${compactFormatter.format(scaledValue)}${unit.suffix}`;
}
