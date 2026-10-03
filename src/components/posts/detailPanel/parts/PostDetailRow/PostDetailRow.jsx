import { useMemo } from "react";

import { useI18n } from "@/i18n/I18nContext";
import PostView from "../../../shared/PostView/PostView";
import usePostViewModel from "../../../shared/usePostViewModel";
import { POST_VIEW_VARIANT, resolvePostViewStyles } from "../../../shared/postViewStyles";
import { resolvePageMeta } from "../../../shared/pageMeta";
import PostItemActions from "../../../actions/PostItemActionsBar";
import { buildPostItemActions } from "../../../actions/actionsFactory";
import PostItemMediaGrid from "../../../shared/PostItemMediaGrid/PostItemMediaGrid";
import PostItemLinkPreviews from "../../../shared/PostItemLinkPreviews/PostItemLinkPreviews";
import PostItemSecondaryMenu from "../../../shared/PostItemSecondaryMenu/PostItemSecondaryMenu";
import PostCommunityNote from "../../../shared/PostCommunityNote/PostCommunityNote";
import { renderPostAvatar } from "../../../shared/avatar/renderPostAvatar";
import NewsReputationBadge from "../../../news/NewsReputationBadge";
import { secondaryMetaClasses } from "../../../postCard/postStyleContract";

/**
 * Renders one post row inside the post detail panel.
 *
 * This is the compact sibling of the post card. It composes the same three
 * layers — `PostView` for structure, `usePostViewModel` for derivation,
 * `postViewStyles` for the class contract — which is what stops the detail panel
 * from drifting away from the feed.
 *
 * It previously duplicated that structure inline. The duplicates were not
 * cosmetic:
 *
 * - it hardcoded `buildPostItemActions("news")`, so an opinion rendered inside
 *   the detail panel got the news action list;
 * - it accepted no vote/repost handlers, so its action bar mutated optimistic
 *   local state that was never persisted;
 * - it re-derived the page total with its own `+1`, which disagreed with the
 *   card for single-page posts.
 *
 * All three now come from the shared layer.
 *
 * @param {object} props
 * @param {object} props.news Post or page entity for this row.
 * @param {number} [props.ordinal=1] 1-based page position, used for "Page N".
 * @param {boolean} [props.showPageLabel=true] Whether page metadata renders.
 * @param {number} [props.entryIndex=0] Page index, used for media routing.
 * @param {boolean} [props.showActions] Whether the action bar slot is filled.
 * @param {boolean} [props.showReputation] Whether this row owns reputation.
 * @param {boolean} [props.showMenu=true] Whether the options menu renders.
 * @param {string} [props.entityType="news"] Post type, used for the action list.
 * @param {Function} [props.buildActions] Action list factory override.
 * @param {Function} props.onOpenProfile Profile click handler.
 * @param {Function} props.onMediaSelect Media click handler.
 * @param {Function} props.buildInlineMediaItems Viewer-aware media builder.
 * @param {object} props.mediaPlaybackState Persisted playback state by id.
 * @param {Function} props.onMediaPlaybackStateChange Playback state callback.
 * @param {boolean} [props.isCompact] Whether video controls use the label form.
 * @param {object} props.contributionShortcutProps Contribution shortcut props.
 * @param {object} props.contentComponentProps Content component overrides.
 * @param {Function} props.handleOpenReplyModal Reply modal opener.
 * @param {Function} props.onOpenContributionSection Contribution section opener.
 * @param {Function} [props.onVotePostItem] Vote mutation.
 * @param {Function} [props.onDeletePostItemVote] Vote removal.
 * @param {Function} [props.onRepostPostItem] Repost mutation.
 * @returns {import("react").ReactElement|null} Post detail row.
 */
export default function PostDetailRow({
  news,
  ordinal = 1,
  showPageLabel = true,
  entryIndex = 0,
  showActions,
  showReputation,
  showMenu = true,
  onOpenProfile,
  onMediaSelect,
  buildInlineMediaItems,
  mediaPlaybackState,
  onMediaPlaybackStateChange,
  isCompact,
  contributionShortcutProps,
  contentComponentProps,
  handleOpenReplyModal,
  onOpenContributionSection,
  entityType = "news",
  buildActions = buildPostItemActions,
  onVotePostItem,
  onDeletePostItemVote,
  onRepostPostItem,
  onEditNews,
}) {
  const { t } = useI18n();
  const styles = useMemo(
    () => resolvePostViewStyles(POST_VIEW_VARIANT.DETAIL_ROW),
    []
  );

  // A page row must not recalculate reputation: only the primary row owns the
  // post's reputation status, so repeating it on every page would contradict it.
  const isPageRow = Boolean(news?.isPage);
  const model = usePostViewModel({
    entity: news,
    entityType,
    showReputation: Boolean(showReputation) && !isPageRow,
    buildMediaItems: buildInlineMediaItems,
    entryIndex,
  });

  // This row is the single place a detail page ordinal is derived. The composer
  // passes an `ordinal`, never a prebuilt label, so the primary row and the page
  // rows cannot disagree about which page they are.
  const pageMeta = resolvePageMeta({
    entity: news,
    t,
    showOrdinal: showPageLabel,
    ordinal,
  });

  const renderSecondary = useMemo(() => {
    if (contentComponentProps?.secondaryMeta) {
      return () => contentComponentProps.secondaryMeta;
    }

    return () => (
      <>
        {model.reputationState ? (
          <span className={secondaryMetaClasses.statusGroup}>
            <NewsReputationBadge news={news} t={t} state={model.reputationState} />
            {model.reputationState.updatedLabel ? (
              <span className={secondaryMetaClasses.updated}>{model.reputationState.updatedLabel}</span>
            ) : null}
          </span>
        ) : null}
        {pageMeta.showOrdinalLabel ? (
          <span className={secondaryMetaClasses.pages}>{pageMeta.ordinalLabel}</span>
        ) : null}
        {pageMeta.showTotalLabel ? (
          <span className={secondaryMetaClasses.pages}>{pageMeta.totalLabel}</span>
        ) : null}
      </>
    );
  }, [
    contentComponentProps,
    model.reputationState,
    news,
    pageMeta.ordinalLabel,
    pageMeta.showOrdinalLabel,
    pageMeta.showTotalLabel,
    pageMeta.totalLabel,
    t,
  ]);

  if (!news) {
    return null;
  }

  const body = (
    <>
      {model.bodyText ? <p className={styles.bodyText}>{model.bodyText}</p> : null}
      {model.mediaItems.length ? (
        <PostItemMediaGrid
          mediaItems={model.mediaItems}
          classes={styles.mediaClasses}
          onMediaSelect={(event, index) => onMediaSelect?.(model.mediaItems[index])}
          mediaPlaybackState={mediaPlaybackState}
          onMediaPlaybackStateChange={onMediaPlaybackStateChange}
          controlsVariant={isCompact ? "label" : "full"}
        />
      ) : null}
      {model.links.length ? (
        <PostItemLinkPreviews
          links={model.links}
          onLinkClick={(event) => event.stopPropagation()}
          maxItems={1}
        />
      ) : null}
      <PostCommunityNote
        news={news}
        onClick={(event) => event.stopPropagation()}
        onOpenContribution={onOpenContributionSection}
      />
      {model.absoluteTimeLabel ? (
        <time className={styles.absoluteTimeLabel} dateTime={model.publishedAt ?? undefined}>
          {model.absoluteTimeLabel}
        </time>
      ) : null}
    </>
  );

  const actions = showActions ? (
    <div className={styles.actionsRow}>
      <PostItemActions
        item={news}
        actionItems={buildActions(entityType)}
        stats={news.stats}
        onReply={handleOpenReplyModal}
        layout={contentComponentProps?.contentActionsLayout ?? "horizontal"}
        replyActive={false}
        showSave
        onVotePostItem={onVotePostItem}
        onDeletePostItemVote={onDeletePostItemVote}
        onRepostPostItem={onRepostPostItem}
        onEditNews={onEditNews}
        {...contributionShortcutProps}
      />
    </div>
  ) : null;

  // Page rows suppress the menu: it acts on the whole post, not one page of it.
  // Omitting the slot removes the node instead of leaving a hidden one behind.
  const headerExtra = showMenu ? (
    <div className={styles.menuWrapper}>
      <PostItemSecondaryMenu type={entityType} item={news} />
    </div>
  ) : null;

  return (
    <section
      className={styles.root}
      aria-label={t("post.newsContentAria", {}, "Contenido de la noticia")}
    >
      <PostView
        headerClasses={styles.headerClasses}
        headerRowClassName={styles.headerRow}
        headerExtra={headerExtra}
        identity={model.identity}
        timeLabel={model.relativeTimeLabel}
        showTime={Boolean(model.relativeTimeLabel)}
        onOpenProfile={onOpenProfile}
        profileAriaLabel={t(
          "aria.openProfileAria",
          { name: model.identity?.displayName || model.identity?.handle || "the account" },
          `Open profile of ${model.identity?.displayName || model.identity?.handle || "the account"}`
        )}
        renderAvatar={() =>
          renderPostAvatar({
            avatarUrl: model.identity?.avatarUrl,
            displayName: model.identity?.displayName,
            handle: model.identity?.handle,
            ...styles.avatarClasses,
          })
        }
        renderSecondary={renderSecondary}
        body={body}
        actions={actions}
      />
    </section>
  );
}
