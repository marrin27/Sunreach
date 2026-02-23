import FeedItemActions from "../../actions/FeedItemActionsBar";
import { buildFeedItemActions } from "../../actions/actionsFactory";
import FeedVideoPlayer from "../../media/FeedVideoPlayer";
import { formatAbsoluteTime } from "../../../../shared/utils/date";
import { getReputationState } from "../../../../shared/utils/reputation";
import styles from "./FeedDetailMiniPostSection.module.css";

function FeedDetailMiniMediaGrid({
  mediaItems,
  isCompact,
  onMediaSelect,
}) {
  if (!mediaItems?.length) return null;

  if (mediaItems.length === 1) {
    const item = mediaItems[0];
    return (
      <div
        className={styles.miniPostMedia}
        style={item.aspectRatio ? { "--media-aspect-ratio": item.aspectRatio } : undefined}
      >
        {item.type === "video" ? (
          <div className={styles.miniPostMediaSingle}>
            <FeedVideoPlayer
              source={item.url}
              poster={item.poster}
              alt={item.alt || "Video de la publicación"}
              objectFit={item.objectFit}
              onExpand={() => onMediaSelect?.({ mediaId: item.id ?? null, mediaUrl: item.url ?? null })}
              variant="inline"
              controlsVariant={isCompact ? "label" : "full"}
            />
          </div>
        ) : (
          <button
            type="button"
            className={`${styles.miniPostMediaButton} ${styles.miniPostMediaSingle}`.trim()}
            onClick={() => onMediaSelect?.({ mediaId: item.id ?? null, mediaUrl: item.url ?? null })}
            aria-label="Abrir imagen ampliada"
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
    styles.miniPostMediaGrid,
    styles[`miniMediaGridCount${Math.min(mediaItems.length, 4)}`],
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.miniPostMedia}>
      <div className={mediaGridClassName}>
        {mediaItems.slice(0, 4).map((item) => (
          <div key={item.id ?? item.url} className={styles.miniPostMediaItem}>
            {item.type === "video" ? (
              <FeedVideoPlayer
                source={item.url}
                poster={item.poster}
                alt={item.alt || "Video de la publicación"}
                objectFit={item.objectFit}
                onExpand={() => onMediaSelect?.({ mediaId: item.id ?? null, mediaUrl: item.url ?? null })}
                variant="inline"
                controlsVariant={isCompact ? "label" : "full"}
              />
            ) : (
              <button
                type="button"
                className={styles.miniPostMediaButton}
                onClick={() => onMediaSelect?.({ mediaId: item.id ?? null, mediaUrl: item.url ?? null })}
                aria-label="Abrir imagen ampliada"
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

export default function FeedDetailMiniPostSection({
  post,
  pageLabel,
  entryIndex = 0,
  hideTimestampDivider = false,
  showActions,
  showReputation,
  onOpenProfile,
  onMediaSelect,
  buildInlineMediaItems,
  isCompact,
  discussionShortcutProps,
  mergedContentComponentProps,
  handleOpenReplyModal,
}) {
  if (!post) return null;

  const displayName = post.displayName ?? post.author?.displayName ?? "";
  const handle = post.handle ?? post.author?.handle ?? "";
  const normalizedHandle = handle ? (handle.startsWith("@") ? handle : `@${handle}`) : "";
  const avatarUrl = post.avatarUrl ?? post.avatar ?? post.author?.avatarUrl ?? post.author?.avatar ?? "";
  const initials = (displayName || handle || "??").replace("@", "").slice(0, 2).toUpperCase();
  const timestampLabel = formatAbsoluteTime(post.postedAt);
  const mediaItems = buildInlineMediaItems(post, entryIndex);
  const totalPages = Array.isArray(post.pages) ? post.pages.length + 1 : 0;
  const shouldShowReputation = showReputation && !post?.isPage;
  const reputationState = shouldShowReputation ? getReputationState(post) : null;
  const reputationToneClass = reputationState
    ? styles[`miniPostReputation${reputationState.status.replace("-", "")}`]
    : "";
  const secondaryMeta = mergedContentComponentProps?.secondaryMeta ?? null;

  return (
    <section className={styles.miniPostBlock} aria-label="Contenido del post">
      <div className={styles.miniPostHeaderRow}>
        <button
          type="button"
          className={styles.miniPostAvatarButton}
          onClick={(e) => {
            e.stopPropagation();
            onOpenProfile?.(post);
          }}
          aria-label={`Abrir perfil de ${displayName || handle || "la cuenta"}`}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className={styles.miniPostAvatar} />
          ) : (
            <span className={styles.miniPostAvatarFallback} aria-hidden="true">{initials}</span>
          )}
        </button>

        <div className={styles.miniPostIdentity}>
          <div className={styles.miniPostTopRow}>
            <div className={styles.miniPostDisplayName}>{displayName}</div>
            {normalizedHandle ? <div className={styles.miniPostHandle}>{normalizedHandle}</div> : null}
          </div>
          {secondaryMeta ? (
            <div className={styles.miniPostSecondaryMetaRow}>{secondaryMeta}</div>
          ) : null}
          <div className={styles.miniPostBottomRow}>
            {shouldShowReputation && reputationState ? (
              <div className={styles.miniPostReputationRow}>
                <i
                  className={[
                    reputationState.icon,
                    styles.miniPostReputationIcon,
                    reputationToneClass,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-hidden="true"
                ></i>
                <span className={[styles.miniPostReputationLabel, reputationToneClass].filter(Boolean).join(" ")}>
                  {reputationState.label}
                </span>
              </div>
            ) : null}
            {pageLabel ? <span className={styles.miniPostPageCount}>{pageLabel}</span> : null}
            {!pageLabel && totalPages > 1 ? <span className={styles.miniPostPageCount}>{totalPages} páginas</span> : null}
          </div>
        </div>
      </div>

      {post.text ? <p className={styles.miniPostText}>{post.text}</p> : null}
      {mediaItems.length ? (
        <FeedDetailMiniMediaGrid
          styles={styles}
          mediaItems={mediaItems}
          isCompact={isCompact}
          onMediaSelect={onMediaSelect}
        />
      ) : null}
      {timestampLabel ? (
        <div
          className={[
            styles.miniPostTimestampInline,
            hideTimestampDivider ? styles.miniPostTimestampInlineNoDivider : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <time dateTime={post.postedAt}>{timestampLabel}</time>
        </div>
      ) : null}
      {showActions ? (
        <div className={styles.miniPostActionsRow}>
          <FeedItemActions
            item={post}
            actionItems={buildFeedItemActions("post")}
            stats={post.stats}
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
