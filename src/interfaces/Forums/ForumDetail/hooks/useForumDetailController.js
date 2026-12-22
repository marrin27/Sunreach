import { useEffect, useMemo, useRef, useState } from "react";

import { useI18n } from "@/i18n/I18nContext";
import { FORUM_ROLE } from "@/features/forums/repositories";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { normalizeUserHandle } from "@/features/user/repositories";

/**
 * Coordinates the forum detail screen state that depends on the selected forum,
 * route-driven detail selections, and the current member role.
 *
 * The tab state is local once the user interacts with the screen, but it is
 * rehydrated when the forum identity changes. That guard is intentional: the
 * route may provide a new initial tab during navigation, while intermediate
 * renders for the same forum must not overwrite the user's active tab.
 *
 * @param {object} options
 * @param {object|null} options.forum Forum repository entity currently opened.
 * @param {string} [options.initialActiveTab="opinions"] Tab to use when the forum identity changes.
 * @param {Array<object>} [options.opinionItems=[]] Opinions rendered in the opinion tab.
 * @param {Array<object>} [options.newsItems=[]] News rendered in the news tab.
 * @param {Array<object>} [options.communicationItems=[]] Moderator communication groups.
 * @param {string|null} [options.currentUserForumRole=null] Role override for the current profile.
 * @param {string|null} [options.selectedOpinionId] Route-selected opinion id.
 * @param {string|null} [options.selectedNewsId] Route-selected news id.
 * @param {Function} [options.onCloseOpinionDetail] Called when the selected opinion no longer exists.
 * @param {Function} [options.onCloseNewsDetail] Called when the selected news no longer exists.
 * @param {Function} [options.onRequestForumCommunication] Opens the communication composer.
 * @param {Function} [options.onRequestEditForum] Opens the forum editor.
 * @param {Function} [options.onUpdateMemberRole] Promotes or demotes a member.
 * @param {Function} [options.onTransferAdmin] Transfers forum ownership to a moderator.
 * @param {Function} [options.onModerateMember] Expels or bans a member.
 * @param {Function} [options.onTabRouteChange] Syncs tab changes back into the route.
 * @param {Function} [options.onActiveTabChange] Reports the tab being shown so only its timeline is loaded.
 * @returns {object} Derived selections, permissions, menu models, and tab handlers.
 */
export function useForumDetailController({
  forum,
  initialActiveTab = "opinions",
  opinionItems = [],
  newsItems = [],
  communicationItems = [],
  currentUserForumRole = null,
  selectedOpinionId,
  selectedNewsId,
  onCloseOpinionDetail,
  onCloseNewsDetail,
  onRequestForumCommunication,
  onRequestEditForum,
  onUpdateMemberRole,
  onTransferAdmin,
  onModerateMember,
  onTabRouteChange,
  onActiveTabChange,
}) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [selectedCommunicationItemId, setSelectedCommunicationItemId] = useState(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const prevForumRef = useRef(null);

  useEffect(() => {
    const forumId = forum?.id ?? null;
    if (prevForumRef.current === forumId) {
      return;
    }

    setActiveTab(initialActiveTab ?? "opinions");
    setSelectedCommunicationItemId(null);
    prevForumRef.current = forumId;
  }, [forum?.id, initialActiveTab]);

  // The parent loads the timeline of the tab that is actually shown, whatever
  // route or remembered state seeded it.
  useEffect(() => {
    onActiveTabChange?.(activeTab);
  }, [activeTab, onActiveTabChange]);

  useEffect(() => {
    if (selectedNewsId && activeTab !== "news") {
      setActiveTab("news");
    }
  }, [activeTab, selectedNewsId]);

  // The repository returns flat post lists (one entry per post).
  const opinions = opinionItems;

  const selectedCommunicationItem = useMemo(
    () => communicationItems.find((entry) => entry.id === selectedCommunicationItemId) ?? null,
    [communicationItems, selectedCommunicationItemId]
  );

  const communicationOpinions = useMemo(
    () => communicationItems.flatMap((item) => item.opinions ?? []),
    [communicationItems]
  );

  const selectedOpinion = useMemo(
    () => [...opinions, ...communicationOpinions].find((entry) => entry.id === selectedOpinionId) ?? null,
    [opinions, communicationOpinions, selectedOpinionId]
  );

  const newsNews = newsItems;

  const isCurrentUserMember = useMemo(() => {
    if (typeof forum?.isMember === "boolean") {
      return forum.isMember;
    }
    const currentHandle = normalizeUserHandle(getCurrentUser()?.handle);
    return forum?.members?.some(
      (member) => normalizeUserHandle(member.handle) === currentHandle
    );
  }, [forum?.isMember, forum?.members]);

  const currentMemberRole =
    currentUserForumRole ??
    forum?.myRole ??
    forum?.members?.find(
      (member) =>
        normalizeUserHandle(member.handle) ===
        normalizeUserHandle(getCurrentUser()?.handle)
    )?.role;
  const canManageForum = currentMemberRole === FORUM_ROLE.ADMIN;
  const canModerateForum =
    currentMemberRole === FORUM_ROLE.ADMIN ||
    currentMemberRole === FORUM_ROLE.MODERATOR;
  const canPublishCommunication = canModerateForum;

  /**
   * Applies the local moderation hierarchy.
   *
   * Moderators can only act on regular members; admins can act on every
   * non-admin member so there is never a peer-admin moderation action.
   */
  const canModerateMember = (memberRole) => {
    if (!canModerateForum) {
      return false;
    }

    if (currentMemberRole === FORUM_ROLE.MODERATOR) {
      return memberRole === FORUM_ROLE.MEMBER;
    }

    return memberRole !== FORUM_ROLE.ADMIN;
  };
  const handleTabChange = (tabId) => {
    if (tabId === activeTab) {
      return;
    }

    if (tabId !== "news") {
      onCloseNewsDetail?.();
    }
    setActiveTab(tabId);
    onTabRouteChange?.(tabId);
  };


  const forumMenuItems = useMemo(
    () => [
      {
        id: "share-forum",
        label: t("forums.menu.shareForum", {}, "Share forum"),
        pending: true,
      },
      {
        id: "mute-forum",
        label: t("forums.menu.muteForum", {}, "Mute forum"),
        pending: true,
      },
      ...(canPublishCommunication
        ? [
            {
              id: "publish-communication",
              label: t("forums.menu.publishCommunication", {}, "Publish communication"),
              onClick: () => onRequestForumCommunication?.(forum.id),
            },
          ]
        : []),
      ...(canManageForum
        ? [
            {
              id: "edit-forum",
              label: t("forums.menu.editForum", {}, "Edit forum"),
              onClick: () => onRequestEditForum?.(forum.id),
            },
          ]
        : []),
    ],
    [
      canManageForum,
      canPublishCommunication,
      forum?.id,
      onRequestEditForum,
      onRequestForumCommunication,
      t,
    ]
  );

  const memberSections = useMemo(() => {
    const members = Array.isArray(forum?.members) ? forum.members : [];
    const byRole = {
      [FORUM_ROLE.ADMIN]: [],
      [FORUM_ROLE.MODERATOR]: [],
      [FORUM_ROLE.MEMBER]: [],
    };

    members.forEach((member) => {
      if (byRole[member.role]) {
        byRole[member.role].push(member);
      } else {
        byRole[FORUM_ROLE.MEMBER].push(member);
      }
    });

    return [
      { id: FORUM_ROLE.ADMIN, label: t("forums.roles.admin", {}, "Admin"), items: byRole[FORUM_ROLE.ADMIN] },
      { id: FORUM_ROLE.MODERATOR, label: t("forums.roles.moderators", {}, "Moderators"), items: byRole[FORUM_ROLE.MODERATOR] },
      { id: FORUM_ROLE.MEMBER, label: t("forums.roles.members", {}, "Members"), items: byRole[FORUM_ROLE.MEMBER] },
    ].filter((section) => section.items.length > 0);
  }, [forum?.members, t]);

    const getMemberMenuItems = (member, onOpenProfile) => {
    const normalizedTarget = normalizeUserHandle(member?.handle);
    const normalizedCurrent = normalizeUserHandle(getCurrentUser()?.handle);
    const isSelf = normalizedTarget && normalizedTarget === normalizedCurrent;

    const baseItems = [
      {
        id: `${member.handle}-open-profile`,
        icon: "fa-regular fa-user",
        label: t("aside.viewProfile", {}, "View profile"),
        onClick: () => onOpenProfile?.(member.profile),
      },
    ];

    if (isSelf) {
      return baseItems;
    }

    const roleItems = [];

    if (canManageForum && member.role !== FORUM_ROLE.ADMIN) {
      roleItems.push({
        id: `${member.handle}-toggle-mod`,
        icon: member.role === FORUM_ROLE.MODERATOR ? "fa-solid fa-user-minus" : "fa-solid fa-user-plus",
        label: member.role === FORUM_ROLE.MODERATOR
          ? t("forums.menu.removeModerator", {}, "Remove moderator")
          : t("forums.menu.assignModerator", {}, "Assign moderator"),
        onClick: () =>
          onUpdateMemberRole?.({
            forumId: forum.id,
            targetHandle: member.handle,
            nextRole:
              member.role === FORUM_ROLE.MODERATOR
                ? FORUM_ROLE.MEMBER
                : FORUM_ROLE.MODERATOR,
          }),
      });

      if (member.role === FORUM_ROLE.MODERATOR) {
        roleItems.push({
          id: `${member.handle}-make-admin`,
          icon: "fa-solid fa-shield",
          label: t("forums.menu.assignAdmin", {}, "Assign admin"),
          onClick: () =>
            onTransferAdmin?.({ forumId: forum.id, targetHandle: member.handle }),
        });
      }
    }

    const moderationItems = canModerateMember(member.role)
      ? [
          {
            id: `${member.handle}-expel`,
            icon: "fa-solid fa-user-xmark",
            label: t("forums.menu.expel", {}, "Expel"),
            onClick: () =>
              onModerateMember?.({
                forumId: forum.id,
                targetHandle: member.handle,
                action: "expel",
              }),
          },
          {
            id: `${member.handle}-ban`,
            icon: "fa-solid fa-ban",
            label: t("forums.menu.ban", {}, "Ban"),
            onClick: () =>
              onModerateMember?.({
                forumId: forum.id,
                targetHandle: member.handle,
                action: "ban",
              }),
          },
        ]
      : [];

    if (roleItems.length || moderationItems.length) {
      baseItems.push({ id: `${member.handle}-divider`, type: "divider" });
    }

    return [...baseItems, ...roleItems, ...moderationItems];
  };

  useEffect(() => {
    if (!selectedOpinionId) {
      return;
    }

    const stillExists = [...opinions, ...communicationOpinions].some(
      (entry) => entry.id === selectedOpinionId
    );
    if (!stillExists) {
      onCloseOpinionDetail?.();
    }
  }, [communicationOpinions, opinions, onCloseOpinionDetail, selectedOpinionId]);

  useEffect(() => {
    if (!selectedNewsId) {
      return;
    }

    const stillExists = newsItems.some((entry) => entry.id === selectedNewsId);
    if (!stillExists) {
      onCloseNewsDetail?.();
    }
  }, [newsItems, onCloseNewsDetail, selectedNewsId]);

  return {
    activeTab,
    handleTabChange,
    selectedCommunicationItemId,
    setSelectedCommunicationItemId,
    notificationsEnabled,
    setNotificationsEnabled,
    selectedCommunicationItem,
    selectedOpinion,
    newsNews,
    isCurrentUserMember,
    currentMemberRole,
    canModerateForum,
    memberSections,
    forumMenuItems,
    getMemberMenuItems,
  };
}
