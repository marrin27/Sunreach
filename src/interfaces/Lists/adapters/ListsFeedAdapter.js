/**
 * Creates the Lists overview behavior contract.
 *
 * The Lists overview opens list detail in an embedded view rather than through
 * feed detail routes, but still exposes the same behavior-contract shape used by
 * list item renderers.
 *
 * @param {Object} config - Lists adapter dependencies.
 * @param {Function} config.onOpenList - List detail open handler.
 * @param {Function} config.onOpenProfile - Profile open handler for list owners.
 * @returns {Object} Embedded list behavior contract.
 */
export function createListsFeedBehaviorContract({
  onOpenList,
  onOpenProfile,
} = {}) {
  return {
    mode: "embedded",
    entityType: "list",
    onOpenDetail: (list, options = {}) => onOpenList?.(list, options),
    onOpenProfile,
  };
}
