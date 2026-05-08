import { useCallback } from "react";

/**
 * Creates a profile navigation callback that preserves the current view state.
 *
 * @param {object} [params]
 * @param {Function} params.onOpenProfile App-level profile navigation callback.
 * @param {Function} params.rememberState Snapshot builder/persister.
 * @param {string} [params.originView=""] Origin view id.
 * @param {string} [params.originSection=""] Origin section label.
 * @param {{ current: boolean }|null} [params.markRememberedRef=null] Optional
 * ref marked when navigation stores a snapshot.
 * @returns {Function} Profile navigation handler.
 */
export default function useProfileNavigation({
  onOpenProfile,
  rememberState,
  originView = "",
  originSection = "",
  markRememberedRef = null,
} = {}) {
  return useCallback(
    (profileData, extra = {}) => {
      if (typeof onOpenProfile !== "function" || !profileData) {
        return;
      }

      const snapshot = typeof rememberState === "function" ? rememberState() : undefined;

      if (markRememberedRef && typeof markRememberedRef === "object") {
        try {
          markRememberedRef.current = true;
        } catch {
          // noop
        }
      }

      onOpenProfile(profileData, {
        originView,
        originSection,
        stateSnapshot: snapshot,
        ...extra,
      });
    },
    [onOpenProfile, rememberState, originView, originSection, markRememberedRef]
  );
}
