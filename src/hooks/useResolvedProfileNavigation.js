import { useCallback } from "react";

import { resolveUserByHandle } from "@/features/user/repositories/selectors";

/**
 * Wraps profile navigation with handle-based user resolution so callers
 * don't repeat `resolveUserByHandle` inline.
 *
 * @param {object} params
 * @param {Function} params.onOpenProfile App-level profile navigation callback.
 * @param {Function} params.rememberState Snapshot builder/persister.
 * @param {string} [params.originView=""] Origin view id.
 * @param {string} [params.originSection=""] Origin section label.
 * @param {{ current: boolean }|null} [params.markRememberedRef=null] Optional ref.
 * @returns {Function} Profile navigation handler accepting a profile item.
 */
export default function useResolvedProfileNavigation({
  onOpenProfile,
  rememberState,
  originView = "",
  originSection = "",
  markRememberedRef = null,
  transform,
  onBeforeNavigate,
  extra,
} = {}) {

  return useCallback(
    (item) => {
      if (!item) return;
      if (typeof onBeforeNavigate === "function") onBeforeNavigate();
      const resolvedUser = resolveUserByHandle(item.handle ?? item?.handle, { allowFallback: true, fallbackUser: item });
      const payload =
        typeof transform === "function"
          ? transform(item, resolvedUser)
          : resolvedUser ?? item;
      const extraPayload =
        typeof extra === "function" ? extra(item, resolvedUser) : extra ?? {};
      // call onOpenProfile directly to inject extra into second arg
      if (typeof onOpenProfile !== "function" || !payload) return;
      const snapshot = typeof rememberState === "function" ? rememberState() : undefined;
      if (markRememberedRef && typeof markRememberedRef === "object") {
        try { markRememberedRef.current = true; } catch { /* noop */ }
      }
      onOpenProfile(payload, {
        originView,
        originSection,
        stateSnapshot: snapshot,
        ...extraPayload,
      });
    },
    [onOpenProfile, rememberState, originView, originSection, markRememberedRef, transform, onBeforeNavigate, extra]
  );
}
