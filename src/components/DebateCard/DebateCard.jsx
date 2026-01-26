import { useMemo } from "react";

import styles from "./DebateCard.module.css";
import { formatAbsoluteTime } from "../../shared/utils/date";
import { formatDebateStatus, formatLinkLabel } from "./DebateCard.data";

export default function DebateCard({
  debate,
  onSelect,
  onOpenProfile,
  className = "",
}) {
  const mediaItems = useMemo(
    () => (Array.isArray(debate?.media) ? debate.media.filter(Boolean) : []),
    [debate?.media]
  );

  const links = useMemo(
    () => (Array.isArray(debate?.links) ? debate.links.filter(Boolean) : []),
    [debate?.links]
  );

  if (!debate) {
    return null;
  }

  const isInteractive = typeof onSelect === "function";
  const createdByProfile = debate.createdBy ?? {};
  const displayName = createdByProfile.displayName ?? debate.displayName;
  const handle = createdByProfile.handle ?? debate.handle;
  const initials = createdByProfile.initials ?? debate.initials;
  const avatarUrl = createdByProfile.avatarUrl ?? debate.avatarUrl;
  const avatarColor = createdByProfile.avatarColor ?? "#2563eb";
  const status = formatDebateStatus({
    status: debate.status,
    participantCount: debate.participantCount,
  });

  const handleClick = () => {
    if (isInteractive) {
      onSelect?.(debate);
    }
  };

  const handleKeyDown = (event) => {
    if (!isInteractive) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect?.(debate);
    }
  };

  const handleOpenProfileClick = (event) => {
    event?.stopPropagation();
    onOpenProfile?.(createdByProfile);
  };

  const cardClassName = [
    styles.debateCard,
    isInteractive ? styles.debateCardInteractive : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article
      className={cardClassName}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      <header className={styles.header}>
        <button
          type="button"
          className={styles.avatarButton}
          onClick={handleOpenProfileClick}
          aria-label={`Abrir perfil de ${displayName ?? ""}`.trim()}
        >
          {avatarUrl ? (
            <span className={styles.avatar}>
              <img
                className={styles.avatarImage}
                src={avatarUrl}
                alt={displayName ?? ""}
                loading="lazy"
              />
            </span>
          ) : (
            <span
              className={styles.avatar}
              aria-hidden="true"
              style={{ backgroundColor: avatarColor }}
            >
              <span className={styles.avatarInitials}>{initials}</span>
            </span>
          )}
        </button>
        <div className={styles.meta}>
          <div className={styles.metaRow}>
            <span className={styles.displayName}>{displayName}</span>
            <span className={styles.handle}>{handle}</span>
            <span className={styles.time}>· {formatAbsoluteTime(debate.postedAt)}</span>
          </div>
          <div className={styles.statusRow}>
            <span
              className={`${styles.statusBadge} ${
                debate.status === "active" ? styles.statusActive : styles.statusInactive
              }`.trim()}
            >
              {status.label}
            </span>
            {status.detail ? (
              <span className={styles.participants}>{status.detail}</span>
            ) : null}
          </div>
        </div>
      </header>
      <div className={styles.body}>
        <h3 className={styles.title}>{debate.title}</h3>
        <p className={styles.context}>{debate.context}</p>
        {mediaItems.length ? (
          <div className={styles.mediaPreview}>
            <img
              src={mediaItems[0].url}
              alt={mediaItems[0].alt ?? ""}
              loading="lazy"
            />
          </div>
        ) : null}
        {links.length ? (
          <div className={styles.linkList}>
            {links.slice(0, 2).map((link) => (
              <span key={link.url ?? link.label} className={styles.linkItem}>
                <i className="fa-solid fa-link" aria-hidden="true"></i>
                <span>{formatLinkLabel(link)}</span>
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
