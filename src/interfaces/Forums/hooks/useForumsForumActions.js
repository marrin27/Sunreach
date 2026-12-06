import { useCallback } from "react";

import { canWriteForums, getForumMemberLimit, moderateForumMember, setForumMemberRole, toggleForumMembership, transferForumAdmin } from "@/features/forums/repositories";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Exported React hook that provides the current module state or behavior.
 * @returns {Object} Hook state, derived values, and actions where applicable.
 */
export default function useForumsForumActions({
  currentUserHandle,
  setForumContentVersion,
  setForumLimitNotice,
}) {
  const { t } = useI18n();

  const rejectUnavailableWrite = useCallback(() => {
    setForumLimitNotice(t("forums.writesUnavailable", {}, "Forum changes are not available yet."));
    return { success: false, reason: "unavailable" };
  }, [setForumLimitNotice, t]);

  const handleToggleForumMembership = useCallback(
    (forumId) => {
      if (!canWriteForums()) {
        return rejectUnavailableWrite();
      }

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
    [currentUserHandle, rejectUnavailableWrite, setForumContentVersion, setForumLimitNotice, t]
  );

  const handleUpdateMemberRole = useCallback(
    ({ forumId, targetHandle, nextRole }) => {
      if (!canWriteForums()) {
        return rejectUnavailableWrite();
      }

      const result = setForumMemberRole({ forumId, actorHandle: currentUserHandle, targetHandle, nextRole });
      if (result?.success) {
        setForumContentVersion((current) => current + 1);
      }
      return result;
    },
    [currentUserHandle, rejectUnavailableWrite, setForumContentVersion]
  );

  const handleTransferAdmin = useCallback(
    ({ forumId, targetHandle }) => {
      if (!canWriteForums()) {
        return rejectUnavailableWrite();
      }

      const result = transferForumAdmin({ forumId, actorHandle: currentUserHandle, targetHandle });
      if (result?.success) {
        setForumContentVersion((current) => current + 1);
      }
      return result;
    },
    [currentUserHandle, rejectUnavailableWrite, setForumContentVersion]
  );

  const handleModerateMember = useCallback(
    ({ forumId, targetHandle, action }) => {
      if (!canWriteForums()) {
        return rejectUnavailableWrite();
      }

      const result = moderateForumMember({ forumId, actorHandle: currentUserHandle, targetHandle, action });
      if (result?.success) {
        setForumContentVersion((current) => current + 1);
      }
      return result;
    },
    [currentUserHandle, rejectUnavailableWrite, setForumContentVersion]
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
