import { fromLegacySelectionFields, toLegacySelectionFields } from "./feedSelection";

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

export function readLegacySelection(source = {}) {
  const input = asObject(source);

  return fromLegacySelectionFields({
    selectedNewsId: input.newsId ?? input.selectedNewsId,
    selectedOpinionId: input.opinionId ?? input.selectedOpinionId,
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
    ...(legacySelection.selectedNewsId ? { newsId: legacySelection.selectedNewsId } : {}),
    ...(legacySelection.selectedOpinionId ? { opinionId: legacySelection.selectedOpinionId } : {}),
    ...(legacySelection.selectedNewsId ? { newsId: legacySelection.selectedNewsId } : {}),
  };
}
