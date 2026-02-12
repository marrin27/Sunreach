import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./ForumDetail.module.css";
import { IconButton } from "../../../components/IconButton";
import { TabsNav } from "../../../components/TabsNav";
import TagChip from "../../../components/TagChip";
import ProfileActionGroup from "../../../components/ProfileActionGroup";
import { OpinionList } from "../../../components/OpinionList";
import { OpinionDetailPanel } from "../../../components/OpinionDetailPanel";
import { PostList } from "../../../components/PostList";
import { PostDetailPanel } from "../../../components/PostDetailPanel";
import { FORUM_DETAIL_TABS } from "./ForumDetail.data";
import { formatAbsoluteTime, formatNumber } from "../../../shared/utils/date";
import {
  CURRENT_PROFILE_HANDLE,
  normalizeProfileHandle,
} from "../../../shared/data/profiles";

export default function ForumDetailView({
  forum,
  opinionItems = [],
  newsItems = [],
  onBack,
  onOpenProfile,
  selectedOpinionId,
  selectedNewsId,
  onSelectOpinion,
  onCloseOpinionDetail,
  onSelectNews,
  onCloseNewsDetail,
  visibilityRootRef,
  initialActiveTab = "opiniones",
  onToggleMembership,
}) {
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [selectedNewsPostId, setSelectedNewsPostId] = useState(null);
  const [selectedOpinionItemId, setSelectedOpinionItemId] = useState(null);

  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isForumMenuOpen, setIsForumMenuOpen] = useState(false);

  const prevForumRef = useRef(null);

  useEffect(() => {
    const forumId = forum?.id ?? null;
    if (prevForumRef.current === forumId) {
      return;
    }

    setActiveTab(initialActiveTab ?? "opiniones");
    setSelectedOpinionItemId(null);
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

  const selectedOpinion = useMemo(
    () => opinions.find((entry) => entry.id === selectedOpinionId) ?? null,
    [opinions, selectedOpinionId]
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

  const forumRules = useMemo(
    () => (Array.isArray(forum?.rules) ? forum.rules.slice(0, 10) : []),
    [forum?.rules]
  );

  useEffect(() => {
    if (!selectedOpinionId) {
      return;
    }

    const stillExists = opinions.some((entry) => entry.id === selectedOpinionId);
    if (!stillExists) {
      onCloseOpinionDetail?.();
    }
  }, [opinions, onCloseOpinionDetail, selectedOpinionId]);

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
      <OpinionDetailPanel
        opinion={selectedOpinion}
        onBack={onCloseOpinionDetail}
        onOpenProfile={onOpenProfile}
        visibilityRootRef={visibilityRootRef}
      />
    );
  }

  if (selectedNewsPost && selectedNews) {
    return (
      <PostDetailPanel
        title={selectedNews.title}
        post={selectedNewsPost}
        onBack={() => setSelectedNewsPostId(null)}
        onOpenProfile={onOpenProfile}
        visibilityRootRef={visibilityRootRef}
      />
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
            <PostList
              posts={selectedNews.posts}
              onOpenProfile={onOpenProfile}
              onSelect={(post) => setSelectedNewsPostId(post.id)}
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
            <OpinionList
              opinions={selectedOpinionItem.opinions}
              onSelect={onSelectOpinion}
              onOpenProfile={onOpenProfile}
            />
          )}
        </div>
      </section>
    );
  }

  if (!forum) {
    return null;
  }

  const membersPreview = forum.members.slice(0, 5);
  const currentMemberRole = forum.members.find((member) =>
    normalizeProfileHandle(member.handle) === normalizeProfileHandle(CURRENT_PROFILE_HANDLE)
  )?.role;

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
            {currentMemberRole ? (
              <TagChip label={currentMemberRole} variant="static" className={styles.headerRoleChip} />
            ) : null}
          </div>
          <div className={styles.headerActionsWrap}>
            <EntityHeaderActions
              notificationsEnabled={notificationsEnabled}
              onToggleNotifications={() => setNotificationsEnabled((current) => !current)}
              notificationsAriaLabel="Activar notificaciones del foro"
              onOpenMenu={() => setIsForumMenuOpen((current) => !current)}
              menuAriaLabel="Opciones del foro"
              primaryLabel={isCurrentUserMember ? "Abandonar" : "Unirme"}
              onPrimaryAction={() => onToggleMembership?.(forum.id)}
              primaryActive={isCurrentUserMember}
              primaryAriaLabel={isCurrentUserMember ? "Abandonar foro" : "Unirme al foro"}
            />
            {isForumMenuOpen ? (
              <div className={styles.headerMenu} role="menu">
                <button type="button" role="menuitem" className={styles.headerMenuItem}>Compartir foro</button>
                <button type="button" role="menuitem" className={styles.headerMenuItem}>Silenciar foro</button>
              </div>
            ) : null}
          </div>
        </div>
      </header>
      <div className={styles.detailBanner}>
        <img src={forum.bannerUrl} alt={forum.bannerAlt ?? ""} loading="lazy" />
      </div>
      <div className={styles.detailBody}>
        <div className={styles.detailTopRow}>
          <div className={styles.headerActionsWrap}>
            <ProfileActionGroup
              notificationsEnabled={notificationsEnabled}
              onToggleNotifications={() => setNotificationsEnabled((current) => !current)}
              notificationsAriaLabel="Activar notificaciones del foro"
              onOpenMenu={() => setIsForumMenuOpen((current) => !current)}
              menuAriaLabel="Opciones del foro"
              primaryLabel={isCurrentUserMember ? "Abandonar" : "Unirme"}
              onPrimaryAction={() => onToggleMembership?.(forum.id)}
              primaryActive={isCurrentUserMember}
              primaryAriaLabel={isCurrentUserMember ? "Abandonar foro" : "Unirme al foro"}
            />
            {isForumMenuOpen ? (
              <div className={styles.headerMenu} role="menu">
                <button type="button" role="menuitem" className={styles.headerMenuItem}>Compartir foro</button>
                <button type="button" role="menuitem" className={styles.headerMenuItem}>Silenciar foro</button>
              </div>
            ) : null}
          </div>
          {currentMemberRole ? <TagChip label={currentMemberRole} variant="static" /> : null}
        </div>
        <div className={styles.detailIdentityRow}>
          <h1 className={styles.detailName}>{forum.title}</h1>
        </div>
        <p className={styles.detailDescription}>{forum.description}</p>
        <div className={styles.detailStats}>
          <span>
            <span className={styles.detailStatValue}>
              {formatNumber(forum.memberCount)}
            </span>{" "}
            miembros
          </span>
        </div>
        <p className={styles.detailMetaInfo}>
          <span className={styles.detailMetaInfoItem}>
            <i className="fa-regular fa-calendar" aria-hidden="true"></i>
            {formatAbsoluteTime(forum.createdAt)}
          </span>
          <span className={styles.detailMetaInfoItem}>
            <i className="fa-solid fa-user" aria-hidden="true"></i>
            Creado por {forum.createdBy?.handle}
          </span>
        </p>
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
              onClick={() => onOpenProfile?.(member.profile)}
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
                <span className={styles.memberAvatar} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>

<section className={styles.rulesSection} aria-label="Normas del foro">
          <h2 className={styles.rulesTitle}>Normas</h2>
          <ol className={styles.rulesList}>
            {forumRules.map((rule, index) => (
              <li key={`${forum.id}-rule-${index}`}>{rule}</li>
            ))}
          </ol>
        </section>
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
        ) : (
          <div className={styles.memberGrid}>
            {forum.members.map((member) => (
              <button
                key={`${forum.id}-${member.handle}-card`}
                type="button"
                className={styles.memberCard}
                onClick={() => onOpenProfile?.(member.profile)}
              >
                {member.profile?.avatarUrl ? (
                  <img
                    className={styles.memberAvatar}
                    src={member.profile.avatarUrl}
                    alt={member.profile.displayName}
                    loading="lazy"
                  />
                ) : (
                  <span className={styles.memberAvatar} aria-hidden="true" />
                )}
                <div className={styles.memberCardInfo}>
                  <span className={styles.memberName}>{member.profile?.displayName}</span>
                  <span className={styles.memberRole}>{member.role}</span>
                  <span className={styles.memberHandle}>{member.profile?.handle}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
