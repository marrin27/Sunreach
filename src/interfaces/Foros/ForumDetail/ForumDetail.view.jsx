import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./ForumDetail.module.css";
import { IconButton } from "../../../components/IconButton";
import { TabsNav } from "../../../components/TabsNav";
import TagChip from "../../../components/TagChip";
import ProfileActionGroup from "../../../components/ProfileActionGroup";
import FeedItemList from "../../../components/FeedItemList/FeedItemList";
import { FEED_ITEM_TYPE, OpinionDetailPanel, PostDetailPanel } from "../../../components/Feeds";
import { SecondaryOptionsMenu } from "../../../components/SecondaryOptionsMenu";
import { FORUM_DETAIL_TABS } from "./ForumDetail.data";
import { FORUM_ROLE, reportForumContent } from "../Foros.data";
import { formatCreatedMonthYear, formatNumber } from "../../../shared/utils/date";
import { useForumProfileAction } from "../../../shared/contexts/ForumProfileContext";
import { useForumDetailContext } from "../../../shared/contexts/ForumDetailContext";
import { PostProfileProvider } from "../../../shared/contexts/PostProfileContext";
import { OpinionProfileProvider } from "../../../shared/contexts/OpinionProfileContext";
import {
  CURRENT_PROFILE_HANDLE,
  normalizeProfileHandle,
} from "../../../shared/data/profiles";

export default function ForumDetailView({
  forum,
  initialActiveTab = "opiniones",
}) {
  const {
    opinionItems = [],
    newsItems = [],
    communicationItems = [],
    currentUserForumRole = null,
    onBack,
    selectedOpinionId,
    selectedNewsId,
    onSelectOpinion,
    onCloseOpinionDetail,
    onSelectNews,
    onCloseNewsDetail,
    visibilityRootRef,
    onToggleMembership,
    onRequestForumCommunication,
    onRequestEditForum,
    onShowFeedback,
    onUpdateMemberRole,
    onTransferAdmin,
    onModerateMember,
  } = useForumDetailContext();
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [selectedNewsPostId, setSelectedNewsPostId] = useState(null);
  const [selectedOpinionItemId, setSelectedOpinionItemId] = useState(null);
  const [selectedCommunicationItemId, setSelectedCommunicationItemId] = useState(null);

  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const contextOpenProfile = useForumProfileAction();
  const resolvedOpenProfile = contextOpenProfile;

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

  const selectedNewsPost = useMemo(
    () => selectedNews?.posts?.find((entry) => entry.id === selectedNewsPostId) ?? null,
    [selectedNews, selectedNewsPostId]
  );

  const isCurrentUserMember = useMemo(() => {
    const currentHandle = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
    return forum?.members?.some(
      (member) => normalizeProfileHandle(member.handle) === currentHandle
    );
  }, [forum?.members]);

  const currentMemberRole = currentUserForumRole ?? forum?.members?.find((member) =>
    normalizeProfileHandle(member.handle) === normalizeProfileHandle(CURRENT_PROFILE_HANDLE)
  )?.role;
  const canManageForum = currentMemberRole === FORUM_ROLE.ADMIN;
  const canModerateForum =
    currentMemberRole === FORUM_ROLE.ADMIN || currentMemberRole === FORUM_ROLE.MODERATOR;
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
  const forumMenuItems = useMemo(
    () => [
      {
        id: "share-forum",
        label: "Compartir foro",
        onClick: () => onShowFeedback?.({ message: "Enlace de foro copiado." }),
      },
      {
        id: "mute-forum",
        label: "Silenciar foro",
        onClick: () => onShowFeedback?.({ message: "Notificaciones del foro silenciadas." }),
      },
      ...(canPublishCommunication
        ? [
            {
              id: "publish-communication",
              label: "Publicar comunicación",
              onClick: () => onRequestForumCommunication?.(forum.id),
            },
          ]
        : []),
      ...(canManageForum
        ? [
            {
              id: "edit-forum",
              label: "Editar foro",
              onClick: () => onRequestEditForum?.(forum.id),
            },
          ]
        : []),
    ],
    [canManageForum, canPublishCommunication, forum?.id, onRequestEditForum, onRequestForumCommunication, onShowFeedback]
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
      { id: FORUM_ROLE.ADMIN, label: "Admin", items: byRole[FORUM_ROLE.ADMIN] },
      { id: FORUM_ROLE.MODERATOR, label: "Moderadores", items: byRole[FORUM_ROLE.MODERATOR] },
      { id: FORUM_ROLE.MEMBER, label: "Miembros", items: byRole[FORUM_ROLE.MEMBER] },
    ].filter((section) => section.items.length > 0);
  }, [forum?.members]);

  const getMemberMenuItems = (member) => {
    const normalizedTarget = normalizeProfileHandle(member?.handle);
    const normalizedCurrent = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
    const isSelf = normalizedTarget && normalizedTarget === normalizedCurrent;

    const baseItems = [
      {
        id: `${member.handle}-open-profile`,
        icon: "fa-regular fa-user",
        label: "Ver perfil",
        onClick: () => resolvedOpenProfile?.(member.profile),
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
        label: member.role === FORUM_ROLE.MODERATOR ? "Quitar moderador" : "Nombrar moderador",
        onClick: () =>
          onUpdateMemberRole?.({
            forumId: forum.id,
            targetHandle: member.handle,
            nextRole:
              member.role === FORUM_ROLE.MODERATOR ? FORUM_ROLE.MEMBER : FORUM_ROLE.MODERATOR,
          }),
      });

      if (member.role === FORUM_ROLE.MODERATOR) {
        roleItems.push({
          id: `${member.handle}-make-admin`,
          icon: "fa-solid fa-shield",
          label: "Nombrar admin",
          onClick: () => onTransferAdmin?.({ forumId: forum.id, targetHandle: member.handle }),
        });
      }
    }

    const moderationItems = canModerateMember(member.role)
      ? [
          {
            id: `${member.handle}-expel`,
            icon: "fa-solid fa-user-xmark",
            label: "Expulsar",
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
            label: "Banear",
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

    const stillExists = [...opinions, ...communicationOpinions].some((entry) => entry.id === selectedOpinionId);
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
    setSelectedNewsPostId(null);
  }, [selectedNewsId]);

  if (selectedOpinion) {
    return (
      <OpinionProfileProvider onOpenProfile={resolvedOpenProfile}>
        <OpinionDetailPanel
          opinion={selectedOpinion}
          onBack={onCloseOpinionDetail}
          visibilityRootRef={visibilityRootRef}
        />
      </OpinionProfileProvider>
    );
  }

  if (selectedNewsPost && selectedNews) {
    return (
      <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
        <PostDetailPanel
          title={selectedNews.title}
          post={selectedNewsPost}
          onBack={() => setSelectedNewsPostId(null)}
          visibilityRootRef={visibilityRootRef}
        />
      </PostProfileProvider>
    );
  }

  if (selectedNews) {
    const isRestrictedNews = selectedNews.forumOnly && !isCurrentUserMember;
    return (
      <section
        className={styles.newsDetailPanel}
        aria-label={`Noticias agrupadas: ${selectedNews.title}`}
      >
        <header className={styles.newsDetailHeader}>
          <IconButton
            className={styles.newsBackButton}
            icon="fa-solid fa-arrow-left"
            label="Volver a noticias"
            onClick={() => onCloseNewsDetail?.()}
          />
          <div className={styles.newsDetailMeta}>
            <h1 className={styles.newsDetailTitle}>{selectedNews.title}</h1>
            <p className={styles.newsDetailCount}>
              {formatNumber(selectedNews.postCount)} noticias
            </p>
          </div>
        </header>
        <div className={styles.newsDetailPosts}>
          {isRestrictedNews ? (
            <p className={styles.accessNotice}>Solo miembros del foro pueden interactuar.</p>
          ) : (
            <FeedItemList
              type={FEED_ITEM_TYPE.post}
              items={selectedNews.posts}
              onSelect={(post) => setSelectedNewsPostId(post.id)}
              onReportToForum={(post) =>
                reportForumContent({ forumId: forum.id, contentId: post.id, contentType: "noticia" })
              }
              canModerateForumContent={canModerateForum}
            />
          )}
        </div>
      </section>
    );
  }

  if (selectedOpinionItem) {
    const isRestrictedOpinions = selectedOpinionItem.forumOnly && !isCurrentUserMember;
    return (
      <section
        className={styles.newsDetailPanel}
        aria-label={`Opiniones agrupadas: ${selectedOpinionItem.title}`}
      >
        <header className={styles.newsDetailHeader}>
          <IconButton
            className={styles.newsBackButton}
            icon="fa-solid fa-arrow-left"
            label="Volver a opiniones"
            onClick={() => setSelectedOpinionItemId(null)}
          />
          <div className={styles.newsDetailMeta}>
            <h1 className={styles.newsDetailTitle}>{selectedOpinionItem.title}</h1>
            <p className={styles.newsDetailCount}>
              {formatNumber(selectedOpinionItem.opinionCount)} opiniones
            </p>
          </div>
        </header>
        <div className={styles.newsDetailPosts}>
          {isRestrictedOpinions ? (
            <p className={styles.accessNotice}>Solo miembros del foro pueden interactuar.</p>
          ) : (
            <OpinionProfileProvider onOpenProfile={resolvedOpenProfile}>
              <FeedItemList
                type={FEED_ITEM_TYPE.opinion}
                items={selectedOpinionItem.opinions}
                onSelect={onSelectOpinion}
                onReportToForum={(opinion) =>
                  reportForumContent({ forumId: forum.id, contentId: opinion.id, contentType: "opinion" })
                }
                canModerateForumContent={canModerateForum}
              />
            </OpinionProfileProvider>
          )}
        </div>
      </section>
    );
  }


  if (selectedCommunicationItem) {
    return (
      <section
        className={styles.newsDetailPanel}
        aria-label={`Comunicaciones agrupadas: ${selectedCommunicationItem.title}`}
      >
        <header className={styles.newsDetailHeader}>
          <IconButton
            className={styles.newsBackButton}
            icon="fa-solid fa-arrow-left"
            label="Volver a comunicaciones"
            onClick={() => setSelectedCommunicationItemId(null)}
          />
          <div className={styles.newsDetailMeta}>
            <h1 className={styles.newsDetailTitle}>{selectedCommunicationItem.title}</h1>
            <p className={styles.newsDetailCount}>
              {formatNumber(selectedCommunicationItem.opinionCount)} comunicaciones
            </p>
          </div>
        </header>
        <div className={styles.newsDetailPosts}>
          <OpinionProfileProvider onOpenProfile={resolvedOpenProfile}>
            <FeedItemList
              type={FEED_ITEM_TYPE.opinion}
              items={selectedCommunicationItem.opinions}
              onSelect={onSelectOpinion}
              onReportToForum={(opinion) =>
                reportForumContent({ forumId: forum.id, contentId: opinion.id, contentType: "opinion" })
              }
              canModerateForumContent={canModerateForum}
            />
          </OpinionProfileProvider>
        </div>
      </section>
    );
  }

  if (!forum) {
    return null;
  }

  const membersPreview = forum.members.slice(0, 5);
  return (
    <div className={styles.detailScroll}>
      <header className={styles.detailHeaderBar}>
        <div className={styles.headerRow}>
          <IconButton
            icon="fa-solid fa-arrow-left"
            label="Volver a foros"
            onClick={onBack}
          />
          <div className={styles.headerMeta}>
            <span className={styles.headerTitle}>{forum.title}</span>
          </div>
        </div>
      </header>
      <div className={styles.detailBanner}>
        <img src={forum.bannerUrl} alt={forum.bannerAlt ?? ""} loading="lazy" />
      </div>
      <div className={styles.detailBody}>
        <div className={styles.infoPanel}>
          <div className={styles.detailIdentityRow}>
            <h1 className={styles.detailName}>{forum.title}</h1>
            {currentMemberRole ? <TagChip label={currentMemberRole} variant="static" /> : null}
          </div>
          <p className={styles.detailDescription}>{forum.description}</p>
          <p className={styles.detailMetaInfo}>
            <span className={styles.detailMetaInfoItem}>
              <i className="fa-regular fa-calendar" aria-hidden="true"></i>
              {formatCreatedMonthYear(forum.createdAt)}
            </span>
            <span className={styles.detailMetaInfoItem}>
              <i className="fa-solid fa-user" aria-hidden="true"></i>
              {forum.createdBy?.handle}
            </span>
          </p>
          <div className={styles.headerActionsRow}>
            <div
              className={styles.memberAvatars}
              role="group"
              aria-label={`Miembros destacados: ${membersPreview
                .map((member) => member.profile?.displayName)
                .filter(Boolean)
                .join(", ")}`}
            >
              {membersPreview.map((member, index) => (
                <button
                  key={`${forum.id}-${member.handle}`}
                  type="button"
                  className={styles.memberAvatarButton}
                  onClick={() => resolvedOpenProfile?.(member.profile)}
                  style={{ "--avatar-index": index }}
                >
                  {member.profile?.avatarUrl ? (
                    <img
                      className={styles.memberAvatar}
                      src={member.profile.avatarUrl}
                      alt={member.profile.displayName}
                      loading="lazy"
                    />
                  ) : (
                    <span className={styles.memberListAvatar} aria-hidden="true" />
                  )}
                </button>
              ))}
              <span className={styles.memberCountButton}>
                <strong>{formatNumber(forum.memberCount)}</strong>
                <span>miembros</span>
              </span>
            </div>
            <div className={styles.entityProfile}>
            <div className={styles.headerActionsWrap}>
              <ProfileActionGroup
                notificationsEnabled={notificationsEnabled}
                onToggleNotifications={() => setNotificationsEnabled((current) => !current)}
                notificationsAriaLabel="Activar notificaciones del foro"
                menuItems={forumMenuItems}
                menuAriaLabel="Opciones del foro"
                primaryLabel={isCurrentUserMember ? "Abandonar" : "Unirme"}
                onPrimaryAction={() => onToggleMembership?.(forum.id)}
                primaryActive={isCurrentUserMember}
                primaryAriaLabel={isCurrentUserMember ? "Abandonar foro" : "Unirme al foro"}
              />
            </div>
            </div>
          </div>
        </div>

      </div>

      <TabsNav
        ariaLabel="Secciones del foro"
        variant="menu-panel"
        flushOnNarrow
        tabs={FORUM_DETAIL_TABS}
        activeTab={activeTab}
        onTabChange={(tabId) => setActiveTab(tabId)}
      />

      <div className={styles.detailPanel}>
        {activeTab === "opiniones" ? (
          <ul className={styles.newsList}>
            {opinionItems.map((item) => {
              const isRestricted = item.forumOnly && !isCurrentUserMember;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={styles.newsItemButton}
                    onClick={() => setSelectedOpinionItemId(item.id)}
                    data-restricted={isRestricted ? "true" : "false"}
                  >
                    <div className={styles.newsItem}>
                      <span className={styles.newsTitle}>{item.title}</span>
                      <span className={styles.newsCount}>
                        {formatNumber(item.opinionCount)} opiniones · {item.relativeDateLabel}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : activeTab === "noticias" ? (
          <ul className={styles.newsList}>
            {newsItems.map((item) => {
              const isRestricted = item.forumOnly && !isCurrentUserMember;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={styles.newsItemButton}
                    onClick={() => onSelectNews?.(item)}
                    data-restricted={isRestricted ? "true" : "false"}
                  >
                    <div className={styles.newsItem}>
                      <span className={styles.newsTitle}>{item.title}</span>
                      <span className={styles.newsCount}>
                        {formatNumber(item.postCount)} noticias · {item.relativeDateLabel}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : activeTab === "comunicaciones" ? (
          <ul className={styles.newsList}>
            {communicationItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={styles.newsItemButton}
                  onClick={() => setSelectedCommunicationItemId(item.id)}
                >
                  <div className={styles.newsItem}>
                    <span className={styles.newsTitle}>{item.title}</span>
                    <span className={styles.newsCount}>
                      {formatNumber(item.opinionCount)} comunicaciones · {item.relativeDateLabel}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.memberPanel}>
            {memberSections.map((section) => (
              <section key={section.id} className={styles.memberSection} aria-label={section.label}>
                <h2 className={styles.memberSectionTitle}>{section.label}</h2>
                <ul className={styles.memberList}>
                  {section.items.map((member) => (
                    <li key={`${forum.id}-${member.handle}-row`} className={styles.memberListItem}>
                      <div className={styles.memberRow}>
                        <button
                          type="button"
                          className={styles.memberIdentityButton}
                          onClick={() => resolvedOpenProfile?.(member.profile)}
                        >
                          {member.profile?.avatarUrl ? (
                            <img
                              className={styles.memberListAvatar}
                              src={member.profile.avatarUrl}
                              alt={member.profile.displayName}
                              loading="lazy"
                            />
                          ) : (
                            <span className={styles.memberListAvatar} aria-hidden="true" />
                          )}
                          <span className={styles.memberText}>
                            <span className={styles.memberName}>{member.profile?.displayName}</span>
                            <span className={styles.memberHandle}>{member.profile?.handle}</span>
                          </span>
                        </button>
                        <div className={styles.memberRowActions}>
                          <SecondaryOptionsMenu
                            className={styles.memberOptionsWrap}
                            buttonAriaLabel={`Opciones de ${member.profile?.displayName ?? member.handle}`}
                            items={getMemberMenuItems(member)}
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
