import { useCallback } from "react";

import { getForumMemberLimit, moderateForumMember, setForumMemberRole, toggleForumMembership, transferForumAdmin } from "../data";

const FOROS_DEBUG_PREFIX = "[foros-debug][tabs]";

function logForosDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${FOROS_DEBUG_PREFIX} ${step}`, payload);
}

export default function useForosForumActions({
  currentUserHandle,
  rememberForosState,
  setActiveForumId,
  setActiveTab,
  setForumContentVersion,
  setForumLimitNotice,
  setSearchValue,
  setSelectedNewsId,
  setSelectedOpinionId,
  setSubmittedSearchQuery,
  onForumRouteChange,
  onTabRouteChange,
}) {
  const handleOpenForumDetail = useCallback(
    (forumId) => {
      if (!forumId) {
        return;
      }

      onForumRouteChange?.(forumId);
      setActiveForumId(forumId);
      setSelectedOpinionId(null);
      setSelectedNewsId(null);
      rememberForosState({ activeForumId: forumId, selectedPostId: null, selectedOpinionId: null, selectedNewsId: null });
    },
    [onForumRouteChange, rememberForosState, setActiveForumId, setSelectedNewsId, setSelectedOpinionId]
  );

  const handleToggleForumMembership = useCallback(
    (forumId) => {
      const result = toggleForumMembership({ forumId, handle: currentUserHandle });
      if (!result?.success && result?.reason === "limit") {
        setForumLimitNotice(`Has alcanzado el límite de ${result.limit} foros.`);
        return result;
      }
      if (result?.success) {
        setForumContentVersion((current) => current + 1);
        setForumLimitNotice("");
      }
      return result;
    },
    [currentUserHandle, setForumContentVersion, setForumLimitNotice]
  );

  const handleUpdateMemberRole = useCallback(
    ({ forumId, targetHandle, nextRole }) => {
      const result = setForumMemberRole({ forumId, actorHandle: currentUserHandle, targetHandle, nextRole });
      if (result?.success) {
        setForumContentVersion((current) => current + 1);
      }
      return result;
    },
    [currentUserHandle, setForumContentVersion]
  );

  const handleTransferAdmin = useCallback(
    ({ forumId, targetHandle }) => {
      const result = transferForumAdmin({ forumId, actorHandle: currentUserHandle, targetHandle });
      if (result?.success) {
        setForumContentVersion((current) => current + 1);
      }
      return result;
    },
    [currentUserHandle, setForumContentVersion]
  );

  const handleModerateMember = useCallback(
    ({ forumId, targetHandle, action }) => {
      const result = moderateForumMember({ forumId, actorHandle: currentUserHandle, targetHandle, action });
      if (result?.success) {
        setForumContentVersion((current) => current + 1);
      }
      return result;
    },
    [currentUserHandle, setForumContentVersion]
  );

  const handleCloseForumDetail = useCallback(() => {
    onForumRouteChange?.(null);
    setActiveForumId(null);
    setSelectedOpinionId(null);
    setSelectedNewsId(null);
    rememberForosState({ activeForumId: null, selectedPostId: null, selectedOpinionId: null, selectedNewsId: null });
  }, [onForumRouteChange, rememberForosState, setActiveForumId, setSelectedNewsId, setSelectedOpinionId]);

  const handleSelectTab = useCallback(
    (tabId, activeTab) => {
      logForosDebug("handleSelectTab:input", { tabId, activeTab });

      if (tabId === activeTab) {
        logForosDebug("handleSelectTab:skip-same-tab", { tabId });
        return;
      }

      setActiveTab(tabId);
      setSubmittedSearchQuery("");
      setSearchValue("");
      rememberForosState({ activeTab: tabId });
      onTabRouteChange?.(tabId);

      logForosDebug("handleSelectTab:applied", { tabId });
    },
    [onTabRouteChange, rememberForosState, setActiveTab, setSearchValue, setSubmittedSearchQuery]
  );

  const handleSearchSubmit = useCallback(
    (event, searchValue) => {
      event.preventDefault();
      setSubmittedSearchQuery(searchValue.trim());
    },
    [setSubmittedSearchQuery]
  );

  const buildLimitMessage = useCallback(
    () => `Has alcanzado el límite de ${getForumMemberLimit()} foros.`,
    []
  );

  return {
    handleOpenForumDetail,
    handleToggleForumMembership,
    handleUpdateMemberRole,
    handleTransferAdmin,
    handleModerateMember,
    handleCloseForumDetail,
    handleSelectTab,
    handleSearchSubmit,
    buildLimitMessage,
  };
}
