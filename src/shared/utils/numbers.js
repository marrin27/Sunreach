/**
 * @file Utilidades para formateo de números (compacto, formateo general).
 * Fuente única de verdad para representación de números en la aplicación.
 */

const NUMBER_FORMATTER = new Intl.NumberFormat("es-ES");
const COMPACT_UNITS = [
  { value: 1e12, suffix: "T" },
  { value: 1e9, suffix: "B" },
  { value: 1e6, suffix: "M" },
  { value: 1e3, suffix: "K" },
];

/**
 * Formatea un número a representación compacta (ej: 1500 → 1,5K).
 * Fuente única de verdad para compactar números en toda la aplicación.
 *
 * @param {number} value - Valor numérico a formatear
 * @returns {string} Número formateado y compactado
 */
export function formatNumber(value) {
  const numericValue = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(numericValue)) {
    return NUMBER_FORMATTER.format(0);
  }

  const absValue = Math.abs(numericValue);
  if (absValue < 1000) {
    return NUMBER_FORMATTER.format(Math.round(numericValue));
  }

  let unitIndex = COMPACT_UNITS.findIndex((entry) => absValue >= entry.value);
  if (unitIndex < 0) {
    return NUMBER_FORMATTER.format(Math.round(numericValue));
  }

  let unit = COMPACT_UNITS[unitIndex];
  let scaledValue = numericValue / unit.value;

  if (Math.abs(scaledValue) >= 999.5 && unitIndex > 0) {
    unitIndex -= 1;
    unit = COMPACT_UNITS[unitIndex];
    scaledValue = numericValue / unit.value;
  }

  const fractionDigits = Math.abs(scaledValue) < 10 ? 1 : 0;
  const compactFormatter = new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  });

  return `${compactFormatter.format(scaledValue)}${unit.suffix}`;
}

/**
 * @deprecated Use formatNumber() instead.
 * Este módulo antiguo fue duplicado; se ha consolidado en numbers.js como fuente única de verdad.
 * Mantener para compatibilidad progresiva, se eliminará en próximo refactor.
 */
export function formatCompactNumber(value = 0) {
  console.warn(
    "[DEPRECATED] formatCompactNumber is deprecated. Use formatNumber from 'src/shared/utils/numbers.js' instead."
  );
  return formatNumber(value);
}
