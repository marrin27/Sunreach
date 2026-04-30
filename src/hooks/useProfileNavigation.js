import { useCallback } from "react";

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
        } catch (e) {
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
