import FeedItemActions from "../../../actions/FeedItemActionsBar";
import { buildFeedItemActions } from "../../../actions/actionsFactory";
import FeedVideoPlayer from "../../../media/FeedVideoPlayer";
import FeedItemLinkPreviews from "../../../feedCard/parts/FeedItemLinkPreviews/FeedItemLinkPreviews";
import { useI18n } from "../../../../../contexts/I18nContext";

import FeedItemSecondaryMenu from "../../../feedCard/parts/FeedItemSecondaryMenu/FeedItemSecondaryMenu";
import { formatAbsoluteTime, formatRelativeTime } from "../../../../../utils/date";
import { getProfileByHandle } from "../../../../../repositories/profile/selectors";
import { getReputationState } from "../../../reputation";
import { resolveNewsedAt } from "../../../../../repositories/shared/dateContract";
import NewsStatusLabel from "../../../shared/NewsStatusLabel";
import FeedCommunityNote from "../../../shared/FeedCommunityNote";
import cardStyles from "../../../feedCard/FeedItemCard.module.css";
import styles from "./FeedDetailMiniNewsSection.module.css";

/**
 * Renders inline media for the compact news block inside detail panels.
 *
 * Video playback state is passed in from the parent so inline media and the
 * expanded viewer can preserve playback position across transitions.
 *
 * @param {Object} props
 * @returns {JSX.Element|null}
 */
function FeedDetailMiniMediaGrid({
  mediaItems,
  isCompact,
  onMediaSelect,
  mediaPlaybackState,
  onMediaPlaybackStateChange,
}) {
  const { t } = useI18n();
  
  if (!mediaItems?.length) return null;

  if (mediaItems.length === 1) {
    const item = mediaItems[0];
    return (
      <div
        className={styles.miniNewsMedia}
        style={item.aspectRatio ? { "--media-aspect-ratio": item.aspectRatio } : undefined}
      >
        {item.type === "video" ? (
          <div className={styles.miniNewsMediaSingle}>
            <FeedVideoPlayer
              source={item.url}
              poster={item.poster}
              alt={item.alt || "Video de la publicación"}
              objectFit={item.objectFit}
              onExpand={() => onMediaSelect?.(item)}
              variant="inline"
              controlsVariant={isCompact ? "label" : "full"}
              initialTime={(mediaPlaybackState?.[item.id ?? item.url] || { time: 0 }).time}
              shouldPlay={
                mediaPlaybackState && (item.id ?? item.url) in mediaPlaybackState
                  ? (mediaPlaybackState[item.id ?? item.url] || { isPlaying: false }).isPlaying
                  : undefined
              }
              onTimeSync={(time) => onMediaPlaybackStateChange?.(item.id ?? item.url, { time })}
              onPlayStateChange={(isPlaying) => onMediaPlaybackStateChange?.(item.id ?? item.url, { isPlaying })}
            />
          </div>
        ) : (
          <button
            type="button"
            className={`${styles.miniNewsMediaButton} ${styles.miniNewsMediaSingle}`.trim()}
            onClick={() => onMediaSelect?.(item)}
            aria-label={t("media.openImageLabel", {}, "Abrir imagen ampliada")}
          >
            <img
              src={item.url}
              alt={item.alt || "Contenido visual de la publicación"}
              style={item.objectFit ? { objectFit: item.objectFit } : undefined}
            />
          </button>
        )}
      </div>
    );
  }

  const mediaGridClassName = [
    styles.miniNewsMediaGrid,
    styles[`miniMediaGridCount${Math.min(mediaItems.length, 4)}`],
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.miniNewsMedia}>
      <div className={mediaGridClassName}>
        {mediaItems.slice(0, 4).map((item) => (
          <div key={item.id ?? item.url} className={styles.miniNewsMediaItem}>
            {item.type === "video" ? (
              <FeedVideoPlayer
                source={item.url}
                poster={item.poster}
                alt={item.alt || "Video de la publicación"}
                objectFit={item.objectFit}
                onExpand={() => onMediaSelect?.(item)}
                variant="inline"
                controlsVariant={isCompact ? "label" : "full"}
                initialTime={(mediaPlaybackState?.[item.id ?? item.url] || { time: 0 }).time}
                shouldPlay={
                  mediaPlaybackState && (item.id ?? item.url) in mediaPlaybackState
                    ? (mediaPlaybackState[item.id ?? item.url] || { isPlaying: false }).isPlaying
                    : undefined
                }
                onTimeSync={(time) => onMediaPlaybackStateChange?.(item.id ?? item.url, { time })}
                onPlayStateChange={(isPlaying) => onMediaPlaybackStateChange?.(item.id ?? item.url, { isPlaying })}
              />
            ) : (
              <button
                type="button"
                className={styles.miniNewsMediaButton}
                onClick={() => onMediaSelect?.(item)}
                aria-label={t("media.openImageLabel", {}, "Abrir imagen ampliada")}
              >
                <img
                  src={item.url}
                  alt={item.alt || "Contenido visual de la publicación"}
                  style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Renders a compact news/page row inside the feed detail panel.
 *
 * This section reuses feed-card actions, reputation, community notes, link
 * previews, and profile resolution while adapting layout for the detail view.
 *
 * @param {Object} props
 * @returns {JSX.Element|null}
 */
export default function FeedDetailMiniNewsSection({
  news,
  pageLabel,
  entryIndex = 0,
  hideTimestampDivider = false,
  showActions,
  showReputation,
  onOpenProfile,
  onMediaSelect,
  buildInlineMediaItems,
  mediaPlaybackState,
  onMediaPlaybackStateChange,
  isCompact,
  discussionShortcutProps,
  mergedContentComponentProps,
  handleOpenReplyModal,
  onOpenContributionSection,
  showMenu = true,
}) {
  const { t } = useI18n();
  if (!news) return null;

  const displayName = news.displayName ?? news.author?.displayName ?? "";
  const handle = news.handle ?? news.author?.handle ?? "";
  const normalizedHandle = handle ? (handle.startsWith("@") ? handle : `@${handle}`) : "";
  const avatarUrl = news.avatarUrl ?? news.avatar ?? news.author?.avatarUrl ?? news.author?.avatar ?? "";
  const resolvedProfile = getProfileByHandle(handle, news);
  const initials = (displayName || handle || "??").replace("@", "").slice(0, 2).toUpperCase();
  const newsedAt = resolveNewsedAt(news);
  const timestampLabel = newsedAt ? formatRelativeTime(newsedAt) : "";
  const absoluteTimestampLabel = newsedAt ? formatAbsoluteTime(newsedAt) : "";
  const mediaItems = buildInlineMediaItems(news, entryIndex);
  const links = Array.isArray(news?.attachments?.links) ? news.attachments.links : [];
  const totalPages = Array.isArray(news.pages) ? news.pages.length + 1 : 0;
  const secondaryMeta = mergedContentComponentProps?.secondaryMeta ?? null;
  const detailReputationState = showReputation && !news?.isPage ? getReputationState(news, { t }) : null;
  // Page rows should not recalculate reputation independently; only the
  // primary news item owns the status displayed in detail.
  const defaultSecondaryMeta = secondaryMeta ?? (
    <>
      <NewsStatusLabel status={detailReputationState?.status} label={detailReputationState?.label} icon={detailReputationState?.icon} />
      {pageLabel ? <span className={styles.miniNewsPageCount}>{pageLabel}</span> : null}
      {!pageLabel && totalPages > 1 ? <span className={styles.miniNewsPageCount}>{t("feed.pagesCount", { count: totalPages }, `${totalPages} páginas`)}</span> : null}
    </>
  );

  return (
    <section className={styles.miniNewsBlock} aria-label={t("feed.newsContentAria", {}, "Contenido de la noticia")}>
      <div className={styles.miniNewsHeaderRow}>
        <button
          type="button"
          className={styles.miniNewsAvatarButton}
          onClick={(e) => {
            e.stopPropagation();
            onOpenProfile?.(resolvedProfile ?? news);
          }}
          aria-label={t("aria.openProfileAria", { name: displayName || handle || "la cuenta" }, `Abrir perfil de ${displayName || handle || "la cuenta"}`)}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className={styles.miniNewsAvatar} />
          ) : (
            <span className={styles.miniNewsAvatarFallback} aria-hidden="true">{initials}</span>
          )}
        </button>

        <div className={styles.miniNewsIdentity}>
          <div className={styles.miniNewsTopRow}>
            <button
              type="button"
              className={styles.miniNewsAuthorButton}
              onClick={(event) => {
                event.stopPropagation();
                onOpenProfile?.(resolvedProfile ?? news);
              }}
              aria-label={t("aria.openProfileAria", { name: displayName || handle || "la cuenta" }, `Abrir perfil de ${displayName || handle || "la cuenta"}`)}
            >
              <span className={styles.miniNewsDisplayName}>{displayName}</span>
              {normalizedHandle ? <span className={styles.miniNewsHandle}>{normalizedHandle}</span> : null}
            </button>
            {timestampLabel ? <time className={styles.miniNewsTime} dateTime={newsedAt ?? undefined}>· {timestampLabel}</time> : null}
          </div>
          {defaultSecondaryMeta ? (
            <div className={styles.miniNewsSecondaryMetaRow}>{defaultSecondaryMeta}</div>
          ) : null}
        </div>

        {showMenu ? (
          <div className={styles.miniNewsMenuWrapper}>
            <FeedItemSecondaryMenu type="news" item={news} />
          </div>
        ) : null}
      </div>

      {news.text ? <p className={styles.miniNewsText}>{news.text}</p> : null}
      {mediaItems.length ? (
        <FeedDetailMiniMediaGrid
          styles={styles}
          mediaItems={mediaItems}
          isCompact={isCompact}
          onMediaSelect={onMediaSelect}
          mediaPlaybackState={mediaPlaybackState}
          onMediaPlaybackStateChange={onMediaPlaybackStateChange}
        />
      ) : null}
      {links.length ? (
        <FeedItemLinkPreviews
          links={links}
          classes={{
            list: cardStyles.linkPreviewList,
            card: cardStyles.linkPreviewCard,
            media: cardStyles.linkPreviewMedia,
            content: cardStyles.linkPreviewContent,
            domain: cardStyles.linkPreviewDomain,
            title: cardStyles.linkPreviewTitle,
          }}
          onLinkClick={(event) => event.stopPropagation()}
          maxItems={1}
        />
      ) : null}
      <FeedCommunityNote
        news={news}
        onClick={(event) => event.stopPropagation()}
        onOpenContribution={onOpenContributionSection}
      />
      {absoluteTimestampLabel ? (
        <time className={styles.miniNewsAbsoluteTime} dateTime={newsedAt ?? undefined}>{absoluteTimestampLabel}</time>
      ) : null}

      {showActions ? (
        <div className={styles.miniNewsActionsRow}>
          <FeedItemActions
            item={news}
            actionItems={buildFeedItemActions("news")}
            stats={news.stats}
            onReply={handleOpenReplyModal}
            layout={mergedContentComponentProps?.contentActionsLayout ?? "horizontal"}
            replyActive={false}
            showSave={true}
            {...discussionShortcutProps}
          />
        </div>
      ) : null}
    </section>
  );
}
