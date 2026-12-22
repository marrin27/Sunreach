import { useCallback, useEffect, useState } from "react";

import { useAuthenticatedUser } from "@/application/auth/useAuthenticatedUser";
import { listJoinedForums } from "../repositories/forums.api";

/**
 * Loads the forums the authenticated user belongs to (`GET /forums`).
 *
 * Joined forums are the source of truth for every "my forums" selector (the
 * Home forum filter and the composer audience list). Deriving them from the
 * posts that happen to be loaded hides forums without recent news, so the
 * list is requested on its own. It reloads when the signed-in user changes.
 *
 * @param {Object} [options]
 * @param {boolean} [options.enabled=true] Whether the request should run.
 * @returns {{forums: Array<Object>, isLoading: boolean, error: Error|null, reload: Function}}
 * Joined forum entities, loading flag, last error and a manual reload.
 */
export default function useJoinedForums({ enabled = true } = {}) {
  const currentUser = useAuthenticatedUser();
  const currentUserId = String(currentUser?.id ?? currentUser?._id ?? "");
  const shouldLoad = Boolean(enabled && currentUserId);
  const [reloadToken, setReloadToken] = useState(0);
  const [state, setState] = useState({
    forums: [],
    isLoading: shouldLoad,
    error: null,
  });

  useEffect(() => {
    if (!shouldLoad) {
      setState({ forums: [], isLoading: false, error: null });
      return undefined;
    }

    let isActive = true;
    setState({ forums: [], isLoading: true, error: null });

    listJoinedForums()
      .then((forums) => {
        if (isActive) {
          setState({ forums, isLoading: false, error: null });
        }
      })
      .catch((error) => {
        if (isActive) {
          setState({ forums: [], isLoading: false, error });
        }
      });

    return () => {
      isActive = false;
    };
  }, [shouldLoad, currentUserId, reloadToken]);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  return { ...state, reload };
}
