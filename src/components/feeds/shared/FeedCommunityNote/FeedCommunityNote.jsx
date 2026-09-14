import { getReputationState } from "../../news/reputationState";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./FeedCommunityNote.module.css";
import { NEWS_REPUTATION_STATUS } from "@/features/feeds/entities/news/reputationStatus";

/**
 * Resolves a display label for a community-note source link.
 *
 * @param {string|Object} link Raw link value.
 * @param {number} fallbackIndex Index used for fallback labels.
 * @returns {string}
 */
function resolveLinkLabel(link, fallbackIndex) {
  if (!link) return `Source ${fallbackIndex + 1}`;

  if (typeof link === "string") {
    try {
      return new URL(link).hostname.replace(/^www\./, "");
    } catch {
      return link;
    }
  }

  if (typeof link === "object") {
    if (link.label) return link.label;
    if (link.title) return link.title;
    if (link.domain) return link.domain;
    if (link.url) {
      try {
        return new URL(link.url).hostname.replace(/^www\./, "");
      } catch {
        return link.url;
      }
    }
  }

  return `Source ${fallbackIndex + 1}`;
}

/**
 * Normalizes media attached to the highlighted community contribution.
 *
 * Community-note media can come from the current attachment contract or older
 * single-media fields, so this adapter returns one consistent render shape.
 *
 * @param {Object|null} highlightedContribution Selected contribution.
 * @returns {Array<Object>} Normalized media items.
 */
function normalizeCommunityMediaItems(highlightedContribution) {
  const attachmentsMedia = Array.isArray(highlightedContribution?.attachments?.media)
    ? highlightedContribution.attachments.media
    : [];

  if (attachmentsMedia.length) {
    return attachmentsMedia
      .map((entry, index) => {
        if (!entry) return null;
        if (typeof entry === "string") {
          return {
            id: `community-media-${index}`,
            type: "image",
            url: entry,
            alt: "Community note attachment",
          };
        }

        const url = entry.url ?? entry.src ?? entry.previewUrl;
        if (!url) return null;

        return {
          id: entry.id ?? `community-media-${index}`,
          type: entry.type === "video" ? "video" : "image",
          url,
          alt: entry.alt ?? "Community note attachment",
          poster: entry.poster ?? entry.thumbnail,
        };
      })
      .filter(Boolean);
  }

  const fallbackMedia = highlightedContribution?.media;
  if (!fallbackMedia) return [];

  if (typeof fallbackMedia === "string") {
    return [{ id: "community-media-fallback", type: "image", url: fallbackMedia, alt: "Community note attachment" }];
  }

  const mediaUrl = fallbackMedia.url ?? fallbackMedia.src ?? fallbackMedia.previewUrl;
  if (!mediaUrl) return [];

  return [
    {
      id: fallbackMedia.id ?? "community-media-fallback",
      type: fallbackMedia.type === "video" ? "video" : "image",
      url: mediaUrl,
      alt: fallbackMedia.alt ?? "Community note attachment",
      poster: fallbackMedia.poster ?? fallbackMedia.thumbnail,
    },
  ];
}

/**
 * Renders the highlighted community contribution for questionable news.
 *
 * The note appears only when reputation is negative and a contribution comment
 * with text exists. This keeps neutral/verified news visually clean while still
 * surfacing reader context for disputed items.
 *
 * @param {Object} props
 * @param {Object} props.news News entity being rendered.
 * @param {Function} [props.onClick] Link click handler.
 * @param {Function} [props.onOpenContribution] Opens the full contribution thread.
 * @param {Object|null} [props.reputationState] Optional precomputed reputation state.
 * @returns {JSX.Element|null}
 */
export default function FeedCommunityNote({
  news,
  onClick,
  onOpenContribution,
  reputationState: reputationStateProp = null,
}) {
  const { t } = useI18n();
  const reputationState = reputationStateProp ?? getReputationState(news);
  const hasNegativeReputation =
    reputationState?.status === NEWS_REPUTATION_STATUS.DISPUTED ||
    reputationState?.status === NEWS_REPUTATION_STATUS.FALSE;
  const communityContributions = Array.isArray(news?.comments)
    ? news.comments.filter(
        (comment) =>
          comment?.mode === "contribution" &&
          typeof comment?.text === "string" &&
          comment.text.trim().length > 0
      )
    : [];

  const highlightedContribution = communityContributions.reduce((best, current) => {
    if (!best) return current;
    const bestScore = Number(best?.likes ?? 0) - Number(best?.dislikes ?? 0);
    const currentScore = Number(current?.likes ?? 0) - Number(current?.dislikes ?? 0);
    return currentScore > bestScore ? current : best;
  }, null);

  if (!highlightedContribution || !hasNegativeReputation) {
    return null;
  }

  const communityMediaItems = normalizeCommunityMediaItems(highlightedContribution);
  const communityLinks = Array.isArray(highlightedContribution?.attachments?.links)
    ? highlightedContribution.attachments.links
    : Array.isArray(highlightedContribution?.links)
      ? highlightedContribution.links
      : [];

  return (
    <section className={styles.communityNote} aria-label={t("feed.communityNoteAria", {}, "Community note")}>
      <header className={styles.communityNoteHeader}>
        <i className="fa-solid fa-circle-info" aria-hidden="true"></i>
        <span>{t("feed.communityNoteLabel", {}, "Readers added context")}</span>
      </header>
      <p className={styles.communityNoteText}>{highlightedContribution.text}</p>

      {typeof onOpenContribution === "function" ? (
        <button
          type="button"
          className={styles.communityNoteContributionButton}
          onClick={(event) => {
            event.stopPropagation();
            onOpenContribution(highlightedContribution);
          }}
        >
          {t("feed.viewFullContribution", {}, "View full contribution")}
        </button>
      ) : null}

      {communityMediaItems.length ? (
        <div className={styles.communityNoteMediaList}>
          {communityMediaItems.map((mediaItem) =>
            mediaItem.type === "video" ? (
              <video
                key={mediaItem.id}
                className={styles.communityNoteVideo}
                controls
                playsInline
                muted
                preload="metadata"
                poster={mediaItem.poster}
              >
                <source src={mediaItem.url} />
              </video>
            ) : (
              <img
                key={mediaItem.id}
                className={styles.communityNoteImage}
                src={mediaItem.url}
                alt={mediaItem.alt}
                loading="lazy"
              />
            )
          )}
        </div>
      ) : null}

      {communityLinks.length ? (
        <ul className={styles.communityNoteLinks}>
          {communityLinks.map((link, index) => {
            const url = typeof link === "string" ? link : link?.url;
            if (!url) return null;

            return (
              <li key={`${url}-${index}`}>
                <a href={url} target="_blank" rel="noreferrer" onClick={onClick}>
                  {resolveLinkLabel(link, index)}
                </a>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}