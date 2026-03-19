import { fromLegacySelectionFields, toLegacySelectionFields } from "./feedSelection";

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

export function readLegacySelection(source = {}) {
  const input = asObject(source);

  return fromLegacySelectionFields({
    selectedPostId: input.postId ?? input.selectedPostId,
    selectedOpinionId: input.opinionId ?? input.selectedOpinionId,
    selectedNewsId: input.newsId ?? input.selectedNewsId,
  });
}

export function buildLegacySelectionPayload(selection) {
  const legacySelection = toLegacySelectionFields(selection);

  return {
    ...legacySelection,
    selectedFeedEntity: selection ?? null,
    feedSelection: selection ?? null,
  };
}

export function buildLegacyDetailOriginFields(selection) {
  const legacySelection = toLegacySelectionFields(selection);

  return {
    ...(legacySelection.selectedPostId ? { postId: legacySelection.selectedPostId } : {}),
    ...(legacySelection.selectedOpinionId ? { opinionId: legacySelection.selectedOpinionId } : {}),
    ...(legacySelection.selectedNewsId ? { newsId: legacySelection.selectedNewsId } : {}),
  };
}
