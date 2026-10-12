import { useCallback } from "react";

import { getForumMemberLimit, moderateForumMember, setForumMemberRole, toggleForumMembership, transferForumAdmin } from "@/features/forums/repositories";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Owns pure forum mutation actions: membership toggling, role changes,
 * moderation, and admin transfer.
 *
 * These handlers only touch the in-memory forum repository and invalidate the
 * content version. They never decide *where* the user should go or persist a
 * view snapshot — that orchestration belongs in `useForumsRouteState`.
 *
 * @param {Object} config - Forum action dependencies.
 * @param {string} config.currentUserHandle - Current profile handle.
 * @param {Function} config.setForumContentVersion - Forum content version setter.
 * @param {Function} config.setForumLimitNotice - Limit notice setter.
 * @returns {Object} Pure forum mutation handlers.
 */
export default function useForumsForumActions({
  currentUserHandle,
  setForumContentVersion,
  setForumLimitNotice,
}) {
  const { t } = useI18n();

  const handleToggleForumMembership = useCallback(
    (forumId) => {
      const result = toggleForumMembership({ forumId, handle: currentUserHandle });
      if (!result?.success && result?.reason === "limit") {
        setForumLimitNotice(t("forums.limitReached", { limit: result.limit }, `You have reached the limit of ${result.limit} forums.`));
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

  const buildLimitMessage = useCallback(
    () => t("forums.limitReached", { limit: getForumMemberLimit() }, `You have reached the limit of ${getForumMemberLimit()} forums.`),
    [t]
  );

  return {
    handleToggleForumMembership,
    handleUpdateMemberRole,
    handleTransferAdmin,
    handleModerateMember,
    buildLimitMessage,
  };
}