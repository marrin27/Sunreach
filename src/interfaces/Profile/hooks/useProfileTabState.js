import { useCallback } from "react";
import { useLocation } from "react-router-dom";
import {
  appendReturnToQuery,
  buildPathWithQuery,
} from "@/application/routing/query";

/**
 * Owns Profile timeline tab orchestration: tab selection, view-memory
 * persistence, and route sync.
 *
 * This is the single place where those three concerns meet for the Profile
 * timeline. Profile header actions (follow, notifications, media viewer,
 * reputation dialog) stay in `useProfileDetailActions`, which only touches
 * local modal state and the follow repository — it never decides which
 * *timeline tab* the user is on.
 *
 * @param {object} params
 * @param {Function} params.setActiveTab Active tab setter.
 * @param {Function} params.rememberProfileState Persists Profile view state.
 * @param {Function} params.navigate App navigation callback.
 * @param {Function} params.buildProfileTabPath Builds the route path for a tab.
 * @param {string} params.profileHandle Current profile handle.
 * @param {string} params.activeTab Current active tab.
 * @returns {object} Tab orchestration handler.
 */
export default function useProfileTabState({
  setActiveTab,
  rememberProfileState,
  navigate,
  buildProfileTabPath,
  profileHandle,
  activeTab,
}) {
  const location = useLocation();

  const handleTimelineTabChange = useCallback(
    (tabId) => {
      if (tabId === activeTab) {
        return;
      }

      rememberProfileState({ activeTab: tabId });
      setActiveTab(tabId);
      const currentQuery = new URLSearchParams(location.search);
      const returnTo = currentQuery.get("returnTo");
      currentQuery.delete("returnTo");
      const preservedQuery = Object.fromEntries(currentQuery.entries());
      const tabPath = buildPathWithQuery(
        buildProfileTabPath(profileHandle, tabId),
        preservedQuery
      );
      navigate(appendReturnToQuery(tabPath, returnTo));
    },
    [activeTab, buildProfileTabPath, location.search, navigate, profileHandle, rememberProfileState, setActiveTab]
  );

  return {
    handleTimelineTabChange,
  };
}