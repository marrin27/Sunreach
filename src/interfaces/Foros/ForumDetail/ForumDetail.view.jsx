import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./ForumDetail.module.css";
import { IconButton } from "../../../components/IconButton";
import { TabsNav } from "../../../components/TabsNav";
import { DebateList } from "../../../components/DebateList";
import { DebateDetailPanel } from "../../../components/DebateDetailPanel";
import { PostList } from "../../../components/PostList";
import { FORUM_DETAIL_TABS } from "./ForumDetail.data";
import { formatNumber } from "../../../shared/utils/date";

export default function ForumDetailView({
  forum,
  debates = [],
  newsItems = [],
  onBack,
  onOpenProfile,
  selectedDebateId,
  selectedNewsId,
  onSelectDebate,
  onCloseDebateDetail,
  onSelectNews,
  onCloseNewsDetail,
  visibilityRootRef,
  initialActiveTab = "debates",
}) {
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const prevForumRef = useRef(null);

  useEffect(() => {
    const forumId = forum?.id ?? null;
    if (prevForumRef.current === forumId) {
      return;
    }

    setActiveTab(initialActiveTab ?? "debates");
    prevForumRef.current = forumId;
  }, [forum?.id, initialActiveTab]);

  useEffect(() => {
    if (selectedNewsId && activeTab !== "noticias") {
      setActiveTab("noticias");
    }
  }, [activeTab, selectedNewsId]);

  const selectedDebate = useMemo(
    () => debates.find((entry) => entry.id === selectedDebateId) ?? null,
    [debates, selectedDebateId]
  );
  const selectedNews = useMemo(
    () => newsItems.find((entry) => entry.id === selectedNewsId) ?? null,
    [newsItems, selectedNewsId]
  );

  useEffect(() => {
    if (!selectedDebateId) {
      return;
    }

    const stillExists = debates.some((entry) => entry.id === selectedDebateId);
    if (!stillExists) {
      onCloseDebateDetail?.();
    }
  }, [debates, onCloseDebateDetail, selectedDebateId]);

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

  if (selectedDebate) {
    return (
      <DebateDetailPanel
        debate={selectedDebate}
        onBack={onCloseDebateDetail}
        onOpenProfile={onOpenProfile}
        visibilityRootRef={visibilityRootRef}
      />
    );
  }

  if (selectedNews) {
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
          <PostList posts={selectedNews.posts} onOpenProfile={onOpenProfile} />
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
          <IconButton
            className={styles.headerSearchButton}
            icon="fa-solid fa-magnifying-glass"
            label="Buscar en el foro"
            onClick={() => {}}
          />
        </div>
      </header>
      <div className={styles.detailBanner}>
        <img src={forum.bannerUrl} alt={forum.bannerAlt ?? ""} loading="lazy" />
      </div>
      <div className={styles.detailBody}>
        <p className={styles.detailDescription}>{forum.description}</p>
        <div className={styles.detailStats}>
          <span>
            <span className={styles.detailStatValue}>
              {formatNumber(forum.memberCount)}
            </span>{" "}
            miembros
          </span>
          <span>
            <span className={styles.detailStatValue}>
              {formatNumber(forum.discussionCount)}
            </span>{" "}
            debates
          </span>
        </div>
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
        {activeTab === "debates" ? (
          <DebateList
            debates={debates}
            onSelect={onSelectDebate}
            onOpenProfile={onOpenProfile}
          />
        ) : activeTab === "noticias" ? (
          <ul className={styles.newsList}>
            {newsItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={styles.newsItemButton}
                  onClick={() => onSelectNews?.(item)}
                >
                  <div className={styles.newsItem}>
                    <span className={styles.newsTitle}>{item.title}</span>
                    <span className={styles.newsCount}>
                      {formatNumber(item.postCount)} noticias
                    </span>
                  </div>
                </button>
              </li>
            ))}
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
