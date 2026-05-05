import { HOME_PATH } from "@/application/routing/routePaths";

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function sanitizeSegment(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

function normalizePath(value, fallback = HOME_PATH) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function normalizeFeedSelection(selection, overrides = {}) {
  const base = asObject(selection);
  const type = sanitizeSegment(overrides.type ?? base.type);
  const id = sanitizeSegment(overrides.id ?? base.id);

  if (!type || !id) {
    return null;
  }

  const origin = sanitizeSegment(overrides.origin ?? base.origin);
  const ownerSection = sanitizeSegment(overrides.ownerSection ?? base.ownerSection);
  const ownerViewKey = sanitizeSegment(overrides.ownerViewKey ?? base.ownerViewKey);
  const originPath = normalizePath(overrides.originPath ?? base.originPath ?? HOME_PATH, HOME_PATH);
  const snapshot = asObject(overrides.snapshot ?? base.snapshot);
  const mediaId = sanitizeSegment(overrides.mediaId ?? base.mediaId);

  return {
    type,
    id,
    ...(origin ? { origin } : {}),
    ...(ownerSection ? { ownerSection } : {}),
    ...(ownerViewKey ? { ownerViewKey } : {}),
    ...(originPath ? { originPath } : {}),
    snapshot,
    ...(mediaId ? { mediaId } : {}),
  };
}

export function createFeedSelection({
  type,
  id,
  origin,
  ownerSection,
  ownerViewKey,
  originPath,
  snapshot,
  mediaId,
} = {}) {
  return normalizeFeedSelection(null, {
    type,
    id,
    origin,
    ownerSection,
    ownerViewKey,
    originPath,
    snapshot,
    mediaId,
  });
}

export function isSameFeedEntity(a, b) {
  const left = normalizeFeedSelection(a);
  const right = normalizeFeedSelection(b);
  if (!left || !right) return false;
  return left.type === right.type && left.id === right.id;
}
