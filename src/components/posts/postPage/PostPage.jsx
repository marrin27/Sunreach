import MentionText from "@/components/texts/MentionText";
import PostItemHeader from "./parts/PostItemHeader/PostItemHeader";
import PostItemMediaGrid from "./parts/PostItemMediaGrid/PostItemMediaGrid";
import PostItemLinkPreviews from "./parts/PostItemLinkPreviews/PostItemLinkPreviews";
import PostCommunityNote from "./parts/PostCommunityNote/PostCommunityNote";

/**
 * Layer 1 of the post-page contract: the shared layout shell.
 *
 * A post is one entity rendered at different densities: a feed row, a detail
 * primary block, or a detail page row. `PostPage` is the arrangement those
 * three share — header, body, actions — and nothing more.
 *
 * This component is deliberately hook-free, store-free and entity-agnostic:
 *
 * - it holds no state,
 * - it reads no context and no repository,
 * - it knows nothing about news vs opinion, nor about `pageCount`, media, or
 *   which actions are available.
 *
 * Everything else arrives through slots. A slot the parent does not pass is not
 * rendered at all, which is deliberately different from a boolean such as
 * `showActions={false}`: omitting the slot removes the branch instead of leaving
 * a dead one behind, and the parent's decision stays visible at the call site.
 *
 * `headerExtra` exists because the options menu is placed differently per
 * variant — absolutely positioned over the card, inline at the end of the
 * header row in the detail panel. Deciding where it goes is a layout choice, so
 * the parent owns it and this shell only reserves the slot.
 *
 * Derivation lives in `usePostPageModel`; the class contract lives in
 * `postPageStyles`.
 */
export default function PostPage({
  headerClasses,
  headerRowClassName = "",
  headerExtra = null,
  identity = {},
  timeLabel,
  showTime,
  onOpenProfile,
  renderAvatar,
  renderSecondary,
  renderPrimaryExtra,
  entity,
  bodyText = "",
  bodyClassName = "",
  bodyTextClassName = "",
  bodyExtra = null,
  mediaItems = [],
  mediaClasses = {},
  onMediaSelect,
  mediaPlaybackState,
  onMediaPlaybackStateChange,
  mediaControlsVariant = "full",
  imageAriaLabel,
  getMediaItemKey,
  links = [],
  hideLinkPreviewsWhenMedia = false,
  onLinkClick,
  communityNoteProps = {},
  absoluteTimeLabel,
  absoluteTimeClassName = "",
  actions,
  className = "",
  profileAriaLabel,
}) {
  const hasMedia = Array.isArray(mediaItems) && mediaItems.length > 0;
  if (!(bodyText || bodyExtra || hasMedia || links?.length || entity)) {
    return null;
  }

  const displayName = identity?.displayName ?? "";
  const handle = identity?.handle ?? "";
  const resolvedProfileAriaLabel =
    profileAriaLabel ?? `Open profile of ${displayName || handle || "the account"}`;

  return (
    <div className={className || undefined}>
      <div className={headerRowClassName || undefined}>
        <PostItemHeader
          classes={headerClasses}
          onOpenProfile={onOpenProfile}
          profile={identity}
          profileAriaLabel={resolvedProfileAriaLabel}
          displayName={displayName}
          handle={handle}
          timeLabel={timeLabel}
          showTime={showTime}
          clickableAuthor
          renderAvatar={renderAvatar}
          renderSecondary={renderSecondary}
          renderPrimaryExtra={renderPrimaryExtra}
        />

        {headerExtra}
      </div>

      <div className={bodyClassName || undefined}>
        {bodyText ? (
          <p className={bodyTextClassName || undefined}>
            <MentionText text={bodyText} onOpenProfile={onOpenProfile} />
          </p>
        ) : null}
        {bodyExtra}
        <PostItemMediaGrid
          mediaItems={mediaItems}
          onMediaSelect={onMediaSelect}
          classes={mediaClasses}
          imageAriaLabel={imageAriaLabel}
          getItemKey={getMediaItemKey}
          mediaPlaybackState={mediaPlaybackState}
          onMediaPlaybackStateChange={onMediaPlaybackStateChange}
          controlsVariant={mediaControlsVariant}
        />
        {!hideLinkPreviewsWhenMedia || !hasMedia ? (
          <PostItemLinkPreviews links={links} onLinkClick={onLinkClick} maxItems={1} />
        ) : null}
        {entity ? <PostCommunityNote news={entity} onOpenProfile={onOpenProfile} {...communityNoteProps} /> : null}
        {absoluteTimeLabel ? (
          <time className={absoluteTimeClassName || undefined}>{absoluteTimeLabel}</time>
        ) : null}
      </div>

      {actions}
    </div>
  );
}
