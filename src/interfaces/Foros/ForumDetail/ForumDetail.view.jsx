import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./ForumDetail.module.css";
import { IconButton } from "../../../components/IconButton";
import { PostList } from "../../../components/PostList";
import { PostDetailPanel } from "../../../components/PostDetailPanel";
import { FORUM_DETAIL_TABS } from "./ForumDetail.data";

export default function ForumDetailView({
  forum,
  posts = [],
  onBack,
  onOpenProfile,
  selectedPostId,
  onSelectPost,
  onClosePostDetail,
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

  const selectedPost = useMemo(
    () => posts.find((entry) => entry.id === selectedPostId) ?? null,
    [posts, selectedPostId]
  );

  useEffect(() => {
    if (!selectedPostId) {
      return;
    }

    const stillExists = posts.some((entry) => entry.id === selectedPostId);
    if (!stillExists) {
      onClosePostDetail?.();
    }
  }, [onClosePostDetail, posts, selectedPostId]);

  if (!forum) {
    return null;
  }

  const membersPreview = forum.members.slice(0, 3);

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
            <span className={styles.headerSubtitle}>
              {forum.createdBy?.displayName}
            </span>
          </div>
        </div>
        <div className={styles.detailBanner}>
          <img src={forum.bannerUrl} alt={forum.bannerAlt ?? ""} loading="lazy" />
        </div>
        <div className={styles.detailBody}>
          <p className={styles.detailDescription}>{forum.description}</p>
          <div className={styles.detailStats}>
            <span>
              <span className={styles.detailStatValue}>
                {forum.memberCount.toLocaleString("es-ES")}
              </span>{" "}
              miembros
            </span>
            <span>
              <span className={styles.detailStatValue}>{forum.discussionCount}</span>{" "}
              debates
            </span>
          </div>
          <div className={styles.detailMembersRow}>
            {membersPreview.map((member) => (
              <button
                key={`${forum.id}-${member.handle}`}
                type="button"
                className={styles.memberButton}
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
                <span className={styles.memberInfo}>
                  <span className={styles.memberName}>
                    {member.profile?.displayName}
                  </span>
                  <span className={styles.memberRole}>{member.role}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className={styles.tablist} role="tablist" aria-label="Secciones del foro">
        {FORUM_DETAIL_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.tabButton} ${
                isActive ? styles.tabButtonActive : ""
              }`.trim()}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className={styles.detailPanel}>
        {activeTab === "debates" ? (
          selectedPost ? (
            <PostDetailPanel
              post={selectedPost}
              onBack={onClosePostDetail}
              backButtonAriaLabel="Volver al foro"
              onOpenProfile={onOpenProfile}
              visibilityRootRef={visibilityRootRef}
              initialConversationMode="comentarios"
            />
          ) : (
            <PostList posts={posts} onSelect={onSelectPost} onOpenProfile={onOpenProfile} />
          )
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
