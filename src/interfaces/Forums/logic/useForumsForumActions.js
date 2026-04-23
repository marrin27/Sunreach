import { useCallback } from "react";

import { getForumMemberLimit, getForoByRouteOrId, moderateForumMember, setForumMemberRole, toggleForumMembership, transferForumAdmin } from "../../../features/forums/repositories/forum";
import { useI18n } from "../../../shared/contexts/I18nContext";


export default function useForumsForumActions({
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
  onSearchRouteChange,
}) {
  const { t } = useI18n();
  const handleOpenForumDetail = useCallback(
    (forumId) => {
      if (!forumId) {
        return;
      }

      const resolvedForum = getForoByRouteOrId(forumId);
      if (!resolvedForum?.id) {
        return;
      }

      onForumRouteChange?.(resolvedForum.id);
      setActiveForumId(resolvedForum.id);
      setSelectedOpinionId(null);
      setSelectedNewsId(null);
      rememberForosState({ activeForumId: resolvedForum.id, selectedNewsId: null, selectedOpinionId: null }, { markRemembered: true });
    },
    [onForumRouteChange, rememberForosState, setActiveForumId, setSelectedNewsId, setSelectedOpinionId]
  );

  const handleToggleForumMembership = useCallback(
    (forumId) => {
      const result = toggleForumMembership({ forumId, handle: currentUserHandle });
      if (!result?.success && result?.reason === "limit") {
        setForumLimitNotice(t("forums.limitReached", { limit: result.limit }, `Has alcanzado el límite de ${result.limit} foros.`));
        return result;
      }
      if (result?.success) {
        setForumContentVersion((current) => current + 1);
        setForumLimitNotice("");
      }
      return result;
    },
    [currentUserHandle, setForumContentVersion, setForumLimitNotice, t]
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
    rememberForosState({ activeForumId: null, selectedNewsId: null, selectedOpinionId: null }, { markRemembered: true });
  }, [onForumRouteChange, rememberForosState, setActiveForumId, setSelectedNewsId, setSelectedOpinionId]);

  const handleSelectTab = useCallback(
    (tabId, activeTab) => {

      if (tabId === activeTab) {
        return;
      }

      setActiveTab(tabId);
      setSubmittedSearchQuery("");
      setSearchValue("");
      rememberForosState({ activeTab: tabId }, { markRemembered: true });
      onTabRouteChange?.(tabId);

    },
    [onTabRouteChange, rememberForosState, setActiveTab, setSearchValue, setSubmittedSearchQuery]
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

  const buildLimitMessage = useCallback(
    () => t("forums.limitReached", { limit: getForumMemberLimit() }, `Has alcanzado el límite de ${getForumMemberLimit()} foros.`),
    [t]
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
