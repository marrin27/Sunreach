import { useEffect, useMemo, useRef, useState } from "react";

import { FORUM_ROLE } from "../../../shared/repositories/forum";
import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import { normalizeProfileHandle } from "../../../shared/repositories/profile/normalizers";
import { useI18n } from "../../../shared/contexts/I18nContext";

function logForumDetailDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][forum-detail-feed] " + step, payload);
}

export function useForumDetailController({
  forum,
  initialActiveTab = "opiniones",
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

    setActiveTab(initialActiveTab ?? "opiniones");
    setSelectedOpinionItemId(null);
    setSelectedCommunicationItemId(null);
    prevForumRef.current = forumId;
  }, [forum?.id, initialActiveTab]);

  useEffect(() => {
    if (selectedNewsId && activeTab !== "noticias") {
      setActiveTab("noticias");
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
    if (activeTab === "noticias" || !selectedNewsId) {
      return;
    }
    onCloseNewsDetail?.();
  }, [activeTab, onCloseNewsDetail, selectedNewsId]);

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
