import { getLinkPreviewData } from "../postPage/links/linkPreviewData";
import { formatMention, resolveUserForEntry, combineClassNames } from "./hooks/threadUtils";
import styles from "./PostComments.module.css";
import UserHandle from "@/components/uiUtils/UserHandle";
import YouBadge from "@/components/uiUtils/YouBadge";

/**
 * Renders comment media using the compact grid rules shared by post comments.
 *
 * @param {Array<Object>} [mediaItems=[]] - Normalized image/video attachments.
 * @returns {import("react").ReactNode} Media grid or null when there is no media.
 */
export function renderCommentMedia(mediaItems = []) {
  if (!mediaItems.length) return null;
  if (mediaItems.length === 1) {
    const item = mediaItems[0];
    return (
      <div className={styles.commentMedia} data-count="1">
        <figure
          className={combineClassNames(styles.commentMediaItem, styles.commentMediaSingle)}
          style={item.aspectRatio ? { "--media-aspect-ratio": item.aspectRatio } : undefined}
        >
          {item.type === "video" ? (
            <video src={item.url} className={styles.commentMediaVisual} controls playsInline muted></video>
          ) : (
            <img src={item.url} alt={item.alt ?? "Contenido relacionado con el comment"} className={styles.commentMediaVisual} loading="lazy" />
          )}
        </figure>
      </div>
    );
  }

  return (
    <div className={styles.commentMedia} data-count={mediaItems.length}>
      <div className={combineClassNames(styles.commentMediaGrid, mediaItems.length === 3 ? styles.commentMediaGridThree : "")} data-count={mediaItems.length}>
        {mediaItems.map((item) => (
          <figure key={item.id ?? item.url} className={styles.commentMediaItem}>
            {item.type === "video" ? (
              <video src={item.url} className={styles.commentMediaVisual} controls playsInline muted></video>
            ) : (
              <img src={item.url} alt={item.alt ?? "Contenido relacionado con el comment"} className={styles.commentMediaVisual} loading="lazy" />
            )}
          </figure>
        ))}
      </div>
    </div>
  );
}

/**
 * Renders a link preview when the comment has no media attachments.
 *
 * @param {Object} comment - Comment entity with optional link attachments.
 * @param {Array<Object>} [mediaItems=[]] - Already resolved media attachments.
 * @returns {import("react").ReactNode} Link preview or null.
 */
export function renderCommentLink(comment, mediaItems = []) {
  if (!comment || mediaItems.length) return null;
  const links = Array.isArray(comment.attachments?.links) ? comment.attachments.links : [];
  const preview = getLinkPreviewData(links[0]);
  if (!preview) return null;

  return (
    <a className={styles.commentLinkPreview} href={preview.url} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}>
      {preview.image ? (
        <span className={styles.commentLinkMedia}>
          <img src={preview.image} alt={preview.imageAlt || preview.title} loading="lazy" />
        </span>
      ) : null}
      <span className={styles.commentLinkContent}>
        <span className={styles.commentLinkDomain}>{preview.siteName}</span>
        <span className={styles.commentLinkTitle}>{preview.title}</span>
        {preview.description ? <span className={styles.commentLinkDescription}>{preview.description}</span> : null}
      </span>
    </a>
  );
}

/**
 * Renders the author, handle, verification, and timestamp row for a comment.
 *
 * @param {Object} comment - Comment entity to describe.
 * @param {Function} resolvedOpenProfile - Profile navigation callback.
 * @param {Function} t - Translation function used for accessible labels.
 * @returns {import("react").ReactElement} Comment metadata row.
 */
export function renderCommentMeta(comment, resolvedOpenProfile, t) {
  const commentUser = resolveUserForEntry(comment);
  const resolvedHandle = commentUser?.handle || comment.handle || formatMention(comment.handle, comment.displayName);
  const resolvedTime = comment.relativeTime || comment.time;
  const profileName = commentUser?.displayName ?? comment.displayName;

  return (
    <div className={styles.commentMeta}>
      <button
        type="button"
        className={styles.commentDisplayNameButton}
        onClick={(event) => {
          event.stopPropagation();
          resolvedOpenProfile?.(commentUser ?? comment);
        }}
        aria-label={t("aside.openProfileAria", { name: profileName }, `Open profile of ${profileName}`)}
      >
        <span className={styles.commentDisplayName}>{commentUser?.displayName ?? comment.displayName}<YouBadge handle={resolvedHandle} /></span>
      </button>
      {comment.isVerified ? (
        <i
          className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
          aria-label={t("comments.verifiedAccount", {}, "Verified account")}
        ></i>
      ) : null}
      <button
        type="button"
        className={styles.commentHandleButton}
        onClick={(event) => {
          event.stopPropagation();
          resolvedOpenProfile?.(commentUser ?? comment);
        }}
        aria-label={t("aside.openProfileAria", { name: profileName }, `Open profile of ${profileName}`)}
      >
        <UserHandle handle={resolvedHandle} className={styles.commentHandle} />
      </button>
      <span aria-hidden="true">·</span>
      <span className={styles.commentTime}>{resolvedTime}</span>
    </div>
  );
}
