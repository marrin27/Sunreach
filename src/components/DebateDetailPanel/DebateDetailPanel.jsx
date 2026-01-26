import { useMemo } from "react";

import styles from "./DebateDetailPanel.module.css";
import { IconButton } from "../IconButton";
import { formatAbsoluteTime } from "../../shared/utils/date";
import { formatDebateStatus, formatLinkLabel } from "../DebateCard/DebateCard.data";
import { buildInitials } from "./DebateDetailPanel.data";

export default function DebateDetailPanel({
  debate,
  onBack,
  onOpenProfile,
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

  const createdByProfile = debate.createdBy ?? {};
  const displayName = createdByProfile.displayName ?? debate.displayName;
  const handle = createdByProfile.handle ?? debate.handle;
  const initials =
    createdByProfile.initials ?? buildInitials(displayName, handle) ?? "";
  const avatarUrl = createdByProfile.avatarUrl ?? debate.avatarUrl;
  const avatarColor = createdByProfile.avatarColor ?? "#2563eb";
  const status = formatDebateStatus({
    status: debate.status,
    participantCount: debate.participantCount,
  });

  return (
    <article className={styles.panel}>
      <header className={styles.header}>
        <IconButton
          icon="fa-solid fa-arrow-left"
          label="Volver al foro"
          onClick={onBack}
        />
        <div className={styles.headerContent}>
          <span className={styles.headerTitle}>{debate.title}</span>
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
      </header>

      <div className={styles.metaRow}>
        <button
          type="button"
          className={styles.avatarButton}
          onClick={() => onOpenProfile?.(createdByProfile)}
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
        <div className={styles.metaInfo}>
          <span className={styles.displayName}>{displayName}</span>
          <span className={styles.handleLine}>
            {handle}
            {debate.postedAt ? ` · ${formatAbsoluteTime(debate.postedAt)}` : ""}
          </span>
        </div>
      </div>

      <p className={styles.context}>{debate.context}</p>

      {mediaItems.length ? (
        <div className={styles.mediaGrid}>
          {mediaItems.map((media) => (
            <img
              key={media.url}
              src={media.url}
              alt={media.alt ?? ""}
              loading="lazy"
            />
          ))}
        </div>
      ) : null}

      {links.length ? (
        <div className={styles.linkGrid}>
          {links.map((link) => (
            <a
              key={link.url ?? link.label}
              href={link.url}
              className={styles.linkItem}
              target="_blank"
              rel="noreferrer"
            >
              <i className="fa-solid fa-link" aria-hidden="true"></i>
              <span>{formatLinkLabel(link)}</span>
            </a>
          ))}
        </div>
      ) : null}
    </article>
  );
}
