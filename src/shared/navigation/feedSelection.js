function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function sanitizeSegment(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

function normalizePath(value, fallback = "/home") {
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
  const originPath = normalizePath(overrides.originPath ?? base.originPath ?? "/home", "/home");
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

export function toLegacySelectionFields(selection) {
  const normalized = normalizeFeedSelection(selection);
  if (!normalized) {
    return {
      selectedPostId: null,
      selectedOpinionId: null,
      selectedNewsId: null,
    };
  }

  return {
    selectedPostId: normalized.type === "post" ? normalized.id : null,
    selectedOpinionId: normalized.type === "opinion" ? normalized.id : null,
    selectedNewsId: normalized.type === "news" ? normalized.id : null,
  };
}

export function fromLegacySelectionFields(source = {}) {
  const input = asObject(source);
  if (sanitizeSegment(input.selectedPostId)) {
    return createFeedSelection({ type: "post", id: input.selectedPostId });
  }

  if (sanitizeSegment(input.selectedOpinionId)) {
    return createFeedSelection({ type: "opinion", id: input.selectedOpinionId });
  }

  if (sanitizeSegment(input.selectedNewsId)) {
    return createFeedSelection({ type: "news", id: input.selectedNewsId });
  }

  return null;
}
