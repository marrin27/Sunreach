import { useMemo } from "react";

export function getListPermissions(list) {
  const isOwnList = Boolean(list?.createdBy?.isCurrentUser);
  const isWatchLater = list?.id === "ver-mas-tarde";

  return {
    isWatchLater,
    canEdit: isOwnList || isWatchLater,
    canDelete: isOwnList && !isWatchLater,
    canRemoveSaved: !isOwnList && !isWatchLater,
    canAddNews: isOwnList || isWatchLater,
  };
}

export default function useListPermissions(list) {
  return useMemo(() => getListPermissions(list), [list]);
}
