import { useSyncExternalStore } from "react";

import {
  readClientAuthUser,
  subscribeClientAuthSession,
} from "@/application/auth/authSession";

/**
 * Exported React hook that provides the current module state or behavior.
 * @returns {Object} Hook state, derived values, and actions where applicable.
 */
export function useAuthenticatedUser() {
  return useSyncExternalStore(
    subscribeClientAuthSession,
    readClientAuthUser,
    readClientAuthUser
  );
}

export default useAuthenticatedUser;
