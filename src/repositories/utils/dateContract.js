function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

export function resolveNewsedAt(entry) {
  if (!isObject(entry)) return null;
  return entry.newsedAt ?? null;
}

export function withNewsedAt(entry) {
  if (!isObject(entry)) return entry;
  const newsedAt = resolveNewsedAt(entry);
  return {
    ...entry,
    newsedAt,
  };
}

export function toNewsTimestamp(entryOrDateLike) {
  const value = isObject(entryOrDateLike) ? resolveNewsedAt(entryOrDateLike) : entryOrDateLike;
  const parsed = new Date(value ?? 0).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}
