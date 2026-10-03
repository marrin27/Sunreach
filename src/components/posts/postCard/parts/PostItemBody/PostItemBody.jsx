import { getCurrentUser } from "@/features/user/repositories";
import partStyles from "./PostItemBody.module.css";
import PostItemActions from "../../../actions/PostItemActionsBar";
import PostItemMediaGrid from "../../../shared/PostItemMediaGrid/PostItemMediaGrid";
import PostItemLinkPreviews from "../../../shared/PostItemLinkPreviews/PostItemLinkPreviews";
import PostCommunityNote from "../../../shared/PostCommunityNote/PostCommunityNote";
import { useI18n } from "@/i18n/I18nContext";
import { buildPostItemActions } from "../../../actions/actionsFactory";
import { getReputationState } from "../../../news/reputationState";

/**
 * Renders the body slot for a post surface.
 *
 * Everything a post exposes — author, timestamp, body text, media, link
 * previews, community notes, and the action bar — belongs to the post itself.
 * This component owns the body content (text, media grid, link previews,
 * community note) and the action bar. It is composed into the shared
 * `PostView` layout shell by the card and the detail panel alike, so
 * the same body renders identically inside a card, a detail panel primary
 * row, or a detail panel page row.
 *
 * @param {object} props
 * @param {object} props.item Domain post entity.
 * @param {object} props.postItem Normalized post-card entity.
 * @param {string} props.bodyText Text content to render.
 * @param {Array<object} props.links Link preview data.
 * @param {Array<object>} props.normalizedMediaItems Media items for the card grid.
 * @param {object} props.styles Adapter CSS class contract.
 * @param {object} props.config Adapter behavior/render config.
 * @param {object} props.mappedItem Entity shape used by the action bar.
 * @param {boolean} props.isInteractive Whether card actions can open detail.
 * @param {Function} props.handlePrimarySelect Primary detail open callback.
 * @param {Function} props.handleMediaClick Media click callback.
 * @param {Function} props.handleContributionShortcut Contribution shortcut handler callback.
 * @param {object} props.mediaPlaybackState Persisted playback state by media id.
 * @param {Function} props.onMediaPlaybackStateChange Playback state update callback.
 * @param {Function} props.onOpenCommunityContribution Community note callback.
 * @param {Function} props.onEditNews Edit callback for current-user items.
 * @param {Function} props.onVotePostItem Vote mutation callback.
 * @param {Function} props.onDeletePostItemVote Vote deletion callback.
 * @param {Function} props.onRepostPostItem Repost mutation callback.
 * @returns {import("react").ReactElement} Post body slot.
 */
export default function PostItemBody({
  item,
  postItem,
  bodyText,
  links,
  normalizedMediaItems,
  styles,
  config,
  mappedItem,
  isInteractive,
  handlePrimarySelect,
  handleMediaClick,
  handleContributionShortcut,
  mediaPlaybackState,
  onMediaPlaybackStateChange,
  onOpenCommunityContribution,
  onEditNews,
  onVotePostItem,
  onDeletePostItemVote,
  onRepostPostItem,
}) {
  const { t } = useI18n();
  const reputationState = getReputationState(item);
  const normalizedAuthorHandle = (
    postItem?.author?.handle ?? item?.createdBy?.handle ?? item?.handle ?? ""
  )
    .toString()
    .toLowerCase();
  const isCurrentUserItem =
    normalizedAuthorHandle &&
    normalizedAuthorHandle === (getCurrentUser()?.handle ?? "").toLowerCase();

  return (
    <div className={styles.body}>
      {bodyText ? <p className={styles.bodyText}>{bodyText}</p> : null}
      {config.renderBodyExtras?.({ item, postItem })}
      <PostItemMediaGrid
        mediaItems={normalizedMediaItems}
        onMediaSelect={handleMediaClick}
        classes={styles.mediaClasses}
        imageAriaLabel={t("media.openImageLabel", {}, "Open enlarged image")}
        getItemKey={(mediaItem, index) => mediaItem.id ?? `${postItem.id}-media-${index}`}
        mediaPlaybackState={mediaPlaybackState}
        onMediaPlaybackStateChange={onMediaPlaybackStateChange}
        controlsVariant="full"
      />

      {!normalizedMediaItems.length ? (
        <PostItemLinkPreviews
          links={links}
          onLinkClick={(event) => event?.stopPropagation?.()}
          maxItems={1}
        />
      ) : null}

      <PostCommunityNote
        news={item}
        reputationState={reputationState}
        onClick={(event) => event.stopPropagation()}
        onOpenContribution={onOpenCommunityContribution}
      />

      <div className={`${styles.actionsRow} ${partStyles.actionsRow}`.trim()}>
        <PostItemActions
          item={mappedItem}
          actionItems={buildPostItemActions(config.type ?? "news")}
          stats={mappedItem.stats}
          onReply={isInteractive ? () => handleContributionShortcut("comments") : undefined}
          showContributionShortcut={isInteractive}
          onOpenContribution={isInteractive ? () => handleContributionShortcut("contribution") : undefined}
          showEditShortcut={isInteractive && isCurrentUserItem}
          onEditNews={isInteractive ? onEditNews : undefined}
          onVotePostItem={onVotePostItem}
          onDeletePostItemVote={onDeletePostItemVote}
          onRepostPostItem={onRepostPostItem}
        />
      </div>
    </div>
  );
}