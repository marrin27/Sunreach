function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

export function resolveNewsedAt(entry) {
  if (!isObject(entry)) return null;
  return entry.newsedAt ?? entry.postedAt ?? entry.createdAt ?? null;
}

export function withLegacyPostedAtAlias(entry) {
  if (!isObject(entry)) return entry;
  const newsedAt = resolveNewsedAt(entry);
  return {
    ...entry,
    newsedAt,
    postedAt: newsedAt,
  };
}

export function toNewsTimestamp(entryOrDateLike) {
  const value = isObject(entryOrDateLike) ? resolveNewsedAt(entryOrDateLike) : entryOrDateLike;
  const parsed = new Date(value ?? 0).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}
