import { useEffect, useMemo, useRef, useState } from "react";

import { useI18n } from "../../../../contexts/I18nContext";
import { FORUM_ROLE } from "../../../../features/forums/repositories";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { normalizeProfileHandle } from "../../../../repositories/profile/normalizers";

function logForumDetailDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][forum-detail-feed] " + step, payload);
}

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
 * @param {Array<object>} [options.opinionItems=[]] Opinion groups rendered in the opinion tab.
 * @param {Array<object>} [options.newsItems=[]] News groups rendered in the news tab.
 * @param {Array<object>} [options.communicationItems=[]] Moderator communication groups.
 * @param {string|null} [options.currentUserForumRole=null] Role override for the current profile.
 * @param {string|null} [options.selectedOpinionId] Route-selected opinion id.
 * @param {string|null} [options.selectedNewsId] Route-selected news id.
 * @param {Function} [options.onCloseOpinionDetail] Called when the selected opinion no longer exists.
 * @param {Function} [options.onCloseNewsDetail] Called when the selected news no longer exists.
 * @param {Function} [options.onShowFeedback] Feedback dispatcher for menu actions.
 * @param {Function} [options.onRequestForumCommunication] Opens the communication composer.
 * @param {Function} [options.onRequestEditForum] Opens the forum editor.
 * @param {Function} [options.onUpdateMemberRole] Promotes or demotes a member.
 * @param {Function} [options.onTransferAdmin] Transfers forum ownership to a moderator.
 * @param {Function} [options.onModerateMember] Expels or bans a member.
 * @param {Function} [options.onTabRouteChange] Syncs tab changes back into the route.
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
  onShowFeedback,
  onRequestForumCommunication,
  onRequestEditForum,
  onUpdateMemberRole,
  onTransferAdmin,
  onModerateMember,
  onTabRouteChange,
}) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [selectedNewsNewsId, setSelectedNewsNewsId] = useState(null);
  const [selectedOpinionItemId, setSelectedOpinionItemId] = useState(null);
  const [selectedCommunicationItemId, setSelectedCommunicationItemId] = useState(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const prevForumRef = useRef(null);

  useEffect(() => {
    const forumId = forum?.id ?? null;
    if (prevForumRef.current === forumId) {
      return;
    }

    setActiveTab(initialActiveTab ?? "opinions");
    setSelectedOpinionItemId(null);
    setSelectedCommunicationItemId(null);
    prevForumRef.current = forumId;
  }, [forum?.id, initialActiveTab]);

  useEffect(() => {
    if (selectedNewsId && activeTab !== "news") {
      setActiveTab("news");
    }
  }, [activeTab, selectedNewsId]);

  const opinions = useMemo(
    () => opinionItems.flatMap((item) => item.opinions ?? []),
    [opinionItems]
  );

  const selectedOpinionItem = useMemo(
    () => opinionItems.find((entry) => entry.id === selectedOpinionItemId) ?? null,
    [opinionItems, selectedOpinionItemId]
  );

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

  const selectedNews = useMemo(
    () => newsItems.find((entry) => entry.id === selectedNewsId) ?? null,
    [newsItems, selectedNewsId]
  );

  const newsNews = useMemo(
    () => newsItems.flatMap((item) => item.news ?? []),
    [newsItems]
  );

  const selectedNewsNews = useMemo(
    () => selectedNews?.news?.find((entry) => entry.id === selectedNewsNewsId) ?? null,
    [selectedNews, selectedNewsNewsId]
  );

  const isCurrentUserMember = useMemo(() => {
    const currentHandle = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
    return forum?.members?.some(
      (member) => normalizeProfileHandle(member.handle) === currentHandle
    );
  }, [forum?.members]);

  const currentMemberRole =
    currentUserForumRole ??
    forum?.members?.find(
      (member) =>
        normalizeProfileHandle(member.handle) ===
        normalizeProfileHandle(CURRENT_PROFILE_HANDLE)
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
        label: t("forums.menu.shareForum", {}, "Compartir foro"),
        onClick: () => onShowFeedback?.({ message: t("forums.feedback.linkCopied", {}, "Enlace de foro copiado.") }),
      },
      {
        id: "mute-forum",
        label: t("forums.menu.muteForum", {}, "Silenciar foro"),
        onClick: () => onShowFeedback?.({ message: t("forums.feedback.notificationsMuted", {}, "Notificaciones del foro silenciadas.") }),
      },
      ...(canPublishCommunication
        ? [
            {
              id: "publish-communication",
              label: t("forums.menu.publishCommunication", {}, "Publicar comunicación"),
              onClick: () => onRequestForumCommunication?.(forum.id),
            },
          ]
        : []),
      ...(canManageForum
        ? [
            {
              id: "edit-forum",
              label: t("forums.menu.editForum", {}, "Editar foro"),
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
      onShowFeedback,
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
      { id: FORUM_ROLE.MODERATOR, label: t("forums.roles.moderators", {}, "Moderadores"), items: byRole[FORUM_ROLE.MODERATOR] },
      { id: FORUM_ROLE.MEMBER, label: t("forums.roles.members", {}, "Miembros"), items: byRole[FORUM_ROLE.MEMBER] },
    ].filter((section) => section.items.length > 0);
  }, [forum?.members, t]);

  const getMemberMenuItems = (member, onOpenProfile) => {
    const normalizedTarget = normalizeProfileHandle(member?.handle);
    const normalizedCurrent = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
    const isSelf = normalizedTarget && normalizedTarget === normalizedCurrent;

    const baseItems = [
      {
        id: `${member.handle}-open-profile`,
        icon: "fa-regular fa-user",
        label: t("aside.viewProfile", {}, "Ver perfil"),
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
          ? t("forums.menu.removeModerator", {}, "Quitar moderador")
          : t("forums.menu.assignModerator", {}, "Nombrar moderador"),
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
          label: t("forums.menu.assignAdmin", {}, "Nombrar admin"),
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
            label: t("forums.menu.expel", {}, "Expulsar"),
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
            label: t("forums.menu.ban", {}, "Banear"),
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

  useEffect(() => {
    setSelectedNewsNewsId(null);
  }, [selectedNewsId]);

  useEffect(() => {
    logForumDetailDebug("state", {
      forumId: forum?.id ?? null,
      activeTab,
      selectedOpinionId,
      selectedNewsId,
      selectedOpinionItemId,
      selectedCommunicationItemId,
      selectedNewsNewsId,
      hasSelectedOpinion: Boolean(selectedOpinion),
      hasSelectedNews: Boolean(selectedNews),
      hasSelectedNewsNews: Boolean(selectedNewsNews),
    });
  }, [
    activeTab,
    forum?.id,
    selectedCommunicationItemId,
    selectedNews,
    selectedNewsId,
    selectedNewsNews,
    newsNews,
    selectedNewsNewsId,
    selectedOpinion,
    selectedOpinionId,
    selectedOpinionItemId,
  ]);

  return {
    activeTab,
    handleTabChange,
    selectedNewsNewsId,
    setSelectedNewsNewsId,
    selectedOpinionItemId,
    setSelectedOpinionItemId,
    selectedCommunicationItemId,
    setSelectedCommunicationItemId,
    notificationsEnabled,
    setNotificationsEnabled,
    selectedOpinionItem,
    selectedCommunicationItem,
    selectedOpinion,
    selectedNews,
    selectedNewsNews,
    newsNews,
    isCurrentUserMember,
    currentMemberRole,
    canModerateForum,
    memberSections,
    forumMenuItems,
    getMemberMenuItems,
  };
}
