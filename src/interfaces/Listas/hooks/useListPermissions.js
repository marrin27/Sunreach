import { useMemo } from "react";

import { getListPermissions } from "../listActions.helpers";

export { getListPermissions };

export default function useListPermissions(list) {
  return useMemo(() => getListPermissions(list), [list]);
}
