import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./ForumDetail.module.css";
import { IconButton } from "../../../components/IconButton";
import { DebateList } from "../../../components/DebateList";
import { DebateDetailPanel } from "../../../components/DebateDetailPanel";
import { FORUM_DETAIL_TABS } from "./ForumDetail.data";

export default function ForumDetailView({
  forum,
  debates = [],
  onBack,
  onOpenProfile,
  selectedDebateId,
  onSelectDebate,
  onCloseDebateDetail,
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

  const selectedDebate = useMemo(
    () => debates.find((entry) => entry.id === selectedDebateId) ?? null,
    [debates, selectedDebateId]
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
              {forum.memberCount.toLocaleString("es-ES")}
            </span>{" "}
            miembros
          </span>
          <span>
            <span className={styles.detailStatValue}>{forum.discussionCount}</span>{" "}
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
          selectedDebate ? (
            <DebateDetailPanel
              debate={selectedDebate}
              onBack={onCloseDebateDetail}
              onOpenProfile={onOpenProfile}
              visibilityRootRef={visibilityRootRef}
            />
          ) : (
            <DebateList
              debates={debates}
              onSelect={onSelectDebate}
              onOpenProfile={onOpenProfile}
            />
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
