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
  const rawCompactValue = absolute / divider;
  const truncatedCompactValue =
    rawCompactValue >= 10
      ? Math.floor(rawCompactValue)
      : Math.floor(rawCompactValue * 10) / 10;

  const compactValue = numericValue < 0 ? -truncatedCompactValue : truncatedCompactValue;
  const formatter = new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: compactValue >= 10 ? 0 : 1,
    maximumFractionDigits: compactValue >= 10 ? 0 : 1,
  });

  const formatted = formatter.format(compactValue);
  const suffix = UNITS[unitIndex];
  return `${formatted}${suffix}`;
}
