import { useCallback } from "react";

import { getForumByRouteOrId } from "@/features/forums/repositories";

/**
 * Owns Forums route orchestration: tab/topic/detail/search handlers that
 * combine domain state, view-memory snapshots, and route updates.
 *
 * This is the single place where those three concerns meet for the Forums
 * overview. Pure forum mutations (membership, moderation, roles) stay in
 * `useForumsForumActions`, which only touches the repository and invalidates
 * the content version — it never decides *where* the user should go.
 *
 * @param {object} params
 * @param {Function} params.setActiveForumId Active forum setter.
 * @param {Function} params.setActiveTab Overview tab setter.
 * @param {Function} params.setSearchValue Search input setter.
 * @param {Function} params.setSubmittedSearchQuery Submitted query setter.
 * @param {Function} params.setActiveTopicFilter Topic filter setter.
 * @param {Function} params.rememberForumsState Persists Forums view state.
 * @param {Function} params.onForumRouteChange Forum detail route callback.
 * @param {Function} params.onTabRouteChange Overview tab route callback.
 * @param {Function} params.onSearchRouteChange Search route callback.
 * @param {string} params.activeTopicFilter Active topic filter id.
 * @returns {object} Route-orchestrated forum handlers.
 */
export default function useForumsRouteState({
  setActiveForumId,
  setActiveTab,
  setSearchValue,
  setSubmittedSearchQuery,
  setActiveTopicFilter,
  rememberForumsState,
  onForumRouteChange,
  onTabRouteChange,
  onSearchRouteChange,
  activeTopicFilter,
}) {
  const handleOpenForumDetail = useCallback(
    (forumId) => {
      if (!forumId) {
        return;
      }

      const resolvedForum = getForumByRouteOrId(forumId);
      if (!resolvedForum?.id) {
        return;
      }

      onForumRouteChange?.(resolvedForum.id);
      setActiveForumId(resolvedForum.id);
      rememberForumsState(
        { activeForumId: resolvedForum.id, selectedNewsId: null, selectedOpinionId: null },
        { markRemembered: true }
      );
    },
    [onForumRouteChange, rememberForumsState, setActiveForumId]
  );

  const handleCloseForumDetail = useCallback(() => {
    onForumRouteChange?.(null);
    setActiveForumId(null);
    rememberForumsState(
      { activeForumId: null, selectedNewsId: null, selectedOpinionId: null },
      { markRemembered: true }
    );
  }, [onForumRouteChange, rememberForumsState, setActiveForumId]);

  const handleSelectTab = useCallback(
    (tabId, activeTab) => {
      if (tabId === activeTab) {
        return;
      }

      setActiveTab(tabId);
      setSubmittedSearchQuery("");
      setSearchValue("");
      rememberForumsState({ activeTab: tabId }, { markRemembered: true });
      onTabRouteChange?.(tabId);
    },
    [onTabRouteChange, rememberForumsState, setActiveTab, setSearchValue, setSubmittedSearchQuery]
  );

  const handleSearchSubmit = useCallback(
    (event, searchValue) => {
      event.preventDefault();
      const normalizedQuery = searchValue.trim();
      setSubmittedSearchQuery(normalizedQuery);
      if (!normalizedQuery) {
        return;
      }

      onSearchRouteChange?.(normalizedQuery);
    },
    [onSearchRouteChange, setSubmittedSearchQuery]
  );

  const handleSelectTopicFilter = useCallback(
    (topicId) => {
      if (!topicId || topicId === activeTopicFilter) {
        return;
      }

      setActiveTopicFilter(topicId);
      rememberForumsState({ activeTopicFilter: topicId }, { markRemembered: true });
      onTabRouteChange?.("suggested", topicId);
    },
    [activeTopicFilter, onTabRouteChange, rememberForumsState, setActiveTopicFilter]
  );

  return {
    handleOpenForumDetail,
    handleCloseForumDetail,
    handleSelectTab,
    handleSearchSubmit,
    handleSelectTopicFilter,
  };
}