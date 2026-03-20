import FeedItemActions from "../../../actions/FeedItemActionsBar";
import { buildFeedItemActions } from "../../../actions/actionsFactory";
import FeedVideoPlayer from "../../../media/FeedVideoPlayer";
import FeedItemLinkPreviews from "../../../feedCard/parts/FeedItemLinkPreviews";

//feedCard/parts/FeedItemLinkPreviews";
import FeedItemSecondaryMenu from "../../../feedCard/parts/FeedItemSecondaryMenu";
import { formatAbsoluteTime, formatRelativeTime } from "../../../../../shared/utils/date";
import { getProfileByHandle } from "../../../../../shared/data/repositories/profileRepository";
import { getReputationState } from "../../../../../shared/utils/reputation";
import PostStatusLabel from "../../../shared/PostStatusLabel";
import FeedCommunityNote from "../../../shared/FeedCommunityNote";
import cardStyles from "../../../feedCard/FeedItemCard.module.css";
import styles from "./FeedDetailMiniPostSection.module.css";

function FeedDetailMiniMediaGrid({
  mediaItems,
  isCompact,
  onMediaSelect,
  mediaPlaybackState,
  onMediaPlaybackStateChange,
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
            className={`${styles.miniPostMediaButton} ${styles.miniPostMediaSingle}`.trim()}
            onClick={() => onMediaSelect?.(item)}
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
                className={styles.miniPostMediaButton}
                onClick={() => onMediaSelect?.(item)}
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
  mediaPlaybackState,
  onMediaPlaybackStateChange,
  isCompact,
  discussionShortcutProps,
  mergedContentComponentProps,
  handleOpenReplyModal,
  onOpenContributionSection,
  showMenu = true,
}) {
  if (!post) return null;

  const displayName = post.displayName ?? post.author?.displayName ?? "";
  const handle = post.handle ?? post.author?.handle ?? "";
  const normalizedHandle = handle ? (handle.startsWith("@") ? handle : `@${handle}`) : "";
  const avatarUrl = post.avatarUrl ?? post.avatar ?? post.author?.avatarUrl ?? post.author?.avatar ?? "";
  const resolvedProfile = getProfileByHandle(handle, post);
  const initials = (displayName || handle || "??").replace("@", "").slice(0, 2).toUpperCase();
  const timestampLabel = post?.postedAt ? formatRelativeTime(post.postedAt) : "";
  const absoluteTimestampLabel = post?.postedAt ? formatAbsoluteTime(post.postedAt) : "";
  const mediaItems = buildInlineMediaItems(post, entryIndex);
  const links = Array.isArray(post?.attachments?.links) ? post.attachments.links : [];
  const totalPages = Array.isArray(post.pages) ? post.pages.length + 1 : 0;
  const secondaryMeta = mergedContentComponentProps?.secondaryMeta ?? null;
  const detailReputationState = showReputation && !post?.isPage ? getReputationState(post) : null;
  const defaultSecondaryMeta = secondaryMeta ?? (
    <>
      <PostStatusLabel status={detailReputationState?.status} label={detailReputationState?.label} icon={detailReputationState?.icon} />
      {pageLabel ? <span className={styles.miniPostPageCount}>{pageLabel}</span> : null}
      {!pageLabel && totalPages > 1 ? <span className={styles.miniPostPageCount}>{totalPages} páginas</span> : null}
    </>
  );

  return (
    <section className={styles.miniPostBlock} aria-label="Contenido del post">
      <div className={styles.miniPostHeaderRow}>
        <button
          type="button"
          className={styles.miniPostAvatarButton}
          onClick={(e) => {
            e.stopPropagation();
            onOpenProfile?.(resolvedProfile ?? post);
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
            <button
              type="button"
              className={styles.miniPostAuthorButton}
              onClick={(event) => {
                event.stopPropagation();
                onOpenProfile?.(resolvedProfile ?? post);
              }}
              aria-label={`Abrir perfil de ${displayName || handle || "la cuenta"}`}
            >
              <span className={styles.miniPostDisplayName}>{displayName}</span>
              {normalizedHandle ? <span className={styles.miniPostHandle}>{normalizedHandle}</span> : null}
            </button>
            {timestampLabel ? <time className={styles.miniPostTime} dateTime={post.postedAt}>· {timestampLabel}</time> : null}
          </div>
          {defaultSecondaryMeta ? (
            <div className={styles.miniPostSecondaryMetaRow}>{defaultSecondaryMeta}</div>
          ) : null}
        </div>

        {showMenu ? (
          <div className={styles.miniPostMenuWrapper}>
            <FeedItemSecondaryMenu type="post" item={post} />
          </div>
        ) : null}
      </div>

      {post.text ? <p className={styles.miniPostText}>{post.text}</p> : null}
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
        post={post}
        onClick={(event) => event.stopPropagation()}
        onOpenContribution={onOpenContributionSection}
      />
      {absoluteTimestampLabel ? (
        <time className={styles.miniPostAbsoluteTime} dateTime={post.postedAt}>{absoluteTimestampLabel}</time>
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
