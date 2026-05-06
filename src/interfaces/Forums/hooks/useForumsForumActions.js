import { useCallback } from "react";

import { getForumMemberLimit, getForoByRouteOrId, moderateForumMember, setForumMemberRole, toggleForumMembership, transferForumAdmin } from "../../../features/forums/repositories";
import { useI18n } from "../../../contexts/I18nContext";


/**
 * Builds forum-level action handlers for membership, moderation, tabs, and search.
 *
 * Repository mutations update the in-memory forum backend, while this hook owns
 * controller state invalidation, route updates, and user-facing limit messages.
 *
 * @param {Object} config - Forum action dependencies.
 * @param {string} config.currentUserHandle - Current profile handle.
 * @param {Function} config.rememberForumsState - Persists Forums view state.
 * @param {Function} config.setActiveForumId - Active forum setter.
 * @param {Function} config.setActiveTab - Active overview tab setter.
 * @param {Function} config.setForumContentVersion - Forum content version setter.
 * @param {Function} config.setForumLimitNotice - Limit notice setter.
 * @param {Function} config.setSearchValue - Search input setter.
 * @param {Function} config.setSelectedNewsId - Selected news setter.
 * @param {Function} config.setSelectedOpinionId - Selected opinion setter.
 * @param {Function} config.setSubmittedSearchQuery - Submitted query setter.
 * @param {Function} config.onForumRouteChange - Forum route navigation callback.
 * @param {Function} config.onTabRouteChange - Tab route navigation callback.
 * @param {Function} config.onSearchRouteChange - Search route navigation callback.
 * @returns {Object} Forum action handlers.
 */
export default function useForumsForumActions({
  currentUserHandle,
  rememberForumsState,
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
      rememberForumsState({ activeForumId: resolvedForum.id, selectedNewsId: null, selectedOpinionId: null }, { markRemembered: true });
    },
    [onForumRouteChange, rememberForumsState, setActiveForumId, setSelectedNewsId, setSelectedOpinionId]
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
    rememberForumsState({ activeForumId: null, selectedNewsId: null, selectedOpinionId: null }, { markRemembered: true });
  }, [onForumRouteChange, rememberForumsState, setActiveForumId, setSelectedNewsId, setSelectedOpinionId]);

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
