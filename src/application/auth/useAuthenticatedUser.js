import { useSyncExternalStore } from "react";

import {
  readClientAuthUser,
  subscribeClientAuthSession,
} from "@/application/auth/authSession";

export function useAuthenticatedUser() {
  return useSyncExternalStore(
    subscribeClientAuthSession,
    readClientAuthUser,
    readClientAuthUser
  );
}

export default useAuthenticatedUser;