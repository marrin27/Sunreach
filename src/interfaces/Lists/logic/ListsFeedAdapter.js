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
