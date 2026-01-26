import styles from "./DebateCard.module.css";
import { formatAbsoluteTime } from "../../shared/utils/date";
import { formatDebateStatus, formatLinkLabel } from "./DebateCard.data";
import PostVideoPlayer from "../PostVideoPlayer/PostVideoPlayer";

export default function DebateCard({
  debate,
  onSelect,
  onOpenProfile,
  className = "",
}) {
  if (!debate) {
    return null;
  }

  const mediaItems = Array.isArray(debate.media) ? debate.media.filter(Boolean) : [];
  const links = Array.isArray(debate.links) ? debate.links.filter(Boolean) : [];
  const visibleMediaItems = mediaItems.slice(0, 4);
  const mediaGridClassName =
    visibleMediaItems.length > 1
      ? styles[`mediaGridCount${Math.min(visibleMediaItems.length, 4)}`]
      : "";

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
        {visibleMediaItems.length ? (
          <div
            className={`${styles.debateMedia} ${
              visibleMediaItems.length > 1 ? styles.debateMediaGrid : ""
            }`.trim()}
            style={
              visibleMediaItems.length === 1 && visibleMediaItems[0].aspectRatio
                ? { "--media-aspect-ratio": visibleMediaItems[0].aspectRatio }
                : undefined
            }
          >
            {visibleMediaItems.length === 1 ? (
              visibleMediaItems[0].type === "video" ? (
                <div className={styles.singleMedia}>
                  <PostVideoPlayer
                    source={visibleMediaItems[0].url}
                    poster={visibleMediaItems[0].poster}
                    alt={visibleMediaItems[0].alt || "Video del debate"}
                    objectFit={visibleMediaItems[0].objectFit}
                    variant="inline"
                  />
                </div>
              ) : (
                <div className={styles.singleMedia}>
                  <img
                    src={visibleMediaItems[0].url}
                    alt={visibleMediaItems[0].alt ?? ""}
                    style={
                      visibleMediaItems[0].objectFit
                        ? { objectFit: visibleMediaItems[0].objectFit }
                        : undefined
                    }
                    loading="lazy"
                  />
                </div>
              )
            ) : (
              <div className={`${styles.mediaGrid} ${mediaGridClassName}`.trim()}>
                {visibleMediaItems.map((item, index) => (
                  <div
                    key={item.id ?? item.url ?? `${debate.id}-media-${index}`}
                    className={styles.mediaGridItem}
                  >
                    {item.type === "video" ? (
                      <PostVideoPlayer
                        source={item.url}
                        poster={item.poster}
                        alt={item.alt || "Video del debate"}
                        objectFit={item.objectFit}
                        variant="inline"
                      />
                    ) : (
                      <div className={styles.mediaGridButton}>
                        <img
                          src={item.url}
                          alt={item.alt || "Imagen del debate"}
                          style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                          loading="lazy"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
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
