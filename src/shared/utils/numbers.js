const UNITS = ["", "K", "M", "B", "T"];

export function formatCompactNumber(value = 0) {
  const numericValue = Number.isFinite(value) ? value : 0;
  const absolute = Math.abs(numericValue);

  if (absolute < 1000) {
    return new Intl.NumberFormat("es-ES").format(numericValue);
  }

  const exponent = Math.floor(Math.log10(absolute));
  const unitIndex = Math.min(Math.floor(exponent / 3), UNITS.length - 1);
  const divider = 10 ** (unitIndex * 3);
  const compactValue = numericValue / divider;
  const formatter = new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: compactValue >= 10 ? 0 : 1,
    maximumFractionDigits: 1,
  });

  const formatted = formatter.format(compactValue);
  const suffix = UNITS[unitIndex];
  return `${formatted}${suffix}`;
}
