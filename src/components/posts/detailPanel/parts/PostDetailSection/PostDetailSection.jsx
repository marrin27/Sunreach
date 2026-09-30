import PostItemActions from "../../../actions/PostItemActionsBar";
import { buildPostItemActions } from "../../../actions/actionsFactory";
import PostItemMediaGrid from "../../../postCard/parts/PostItemMediaGrid/PostItemMediaGrid";
import PostItemLinkPreviews from "../../../postCard/parts/PostItemLinkPreviews/PostItemLinkPreviews";
import { useI18n } from "@/i18n/I18nContext";

import PostItemSecondaryMenu from "../../../postCard/parts/PostItemSecondaryMenu/PostItemSecondaryMenu";
import PostItemHeader from "../../../postCard/parts/PostItemHeader/PostItemHeader";
import { renderPostAvatar } from "../../../shared/avatar/renderPostAvatar";
import { formatAbsoluteTime, formatRelativeTime } from "@/utils/date";
import { getUserByHandle } from "@/features/user/repositories/selectors";
import { getReputationState } from "../../../news/reputationState";
import { resolvePublishedAt } from "@/contracts/dateResolution";
import NewsReputationBadge from "../../../news/NewsReputationBadge";
import PostCommunityNote from "../../../shared/PostCommunityNote/PostCommunityNote";
import { secondaryMetaClasses } from "../../../postCard/postStyleContract";
import styles from "./PostDetailSection.module.css";

const DETAIL_MEDIA_CLASSES = {
  container: styles.miniMedia,
  singleMedia: styles.miniMediaSingle,
  singleMediaButton: `${styles.miniMediaButton} ${styles.miniMediaSingle}`.trim(),
  mediaGrid: styles.miniMediaGrid,
  mediaGridItem: styles.miniMediaItem,
  mediaGridButton: styles.miniMediaButton,
  mediaGridCountClass: (count) => styles[`miniMediaGridCount${count}`],
};
/**
 * Renders a compact news/page row inside the post detail panel.
 *
 * This section reuses post-card actions, reputation, community notes, link
 * previews, and profile resolution while adapting layout for the detail view.
 * `headerClasses`/`avatarClasses` are required from the caller's per-type
 * adapter config and must be the same contract used by the card renderer.
 *
 * @param {Object} props
 * @returns {JSX.Element|null}
 */
export default function PostDetailSection({
  news,
  pageLabel,
  entryIndex = 0,
  showActions,
  showReputation,
  onOpenProfile,
  onMediaSelect,
  buildInlineMediaItems,
  mediaPlaybackState,
  onMediaPlaybackStateChange,
  isCompact,
  contributionShortcutProps,
  mergedContentComponentProps,
  handleOpenReplyModal,
  onOpenContributionSection,
  showMenu = true,
  headerClasses,
  avatarClasses,
}) {
  const { t } = useI18n();
  if (!news) return null;

  const displayName = news.displayName ?? news.author?.displayName ?? news.createdBy?.displayName ?? "";
  const handle = news.handle ?? news.author?.handle ?? news.createdBy?.handle ?? "";
  const avatarUrl = news.avatarUrl ?? news.avatar ?? news.author?.avatarUrl ?? news.author?.avatar ?? news.createdBy?.avatarUrl ?? news.createdBy?.avatar ?? "";
  const resolvedUser = getUserByHandle(handle, news);
  const publishedAt = resolvePublishedAt(news);
  const timestampLabel = publishedAt ? formatRelativeTime(publishedAt) : "";
  const absoluteTimestampLabel = publishedAt ? formatAbsoluteTime(publishedAt) : "";
  const mediaItems = buildInlineMediaItems(news, entryIndex);
  const links = Array.isArray(news?.attachments?.links) ? news.attachments.links : [];
  // pageCount = number of EXTRA pages (never includes the main one, see
  // post_mapper.py) — the displayed total always adds 1 for the main page.
  const totalPages = typeof news.pageCount === "number" ? news.pageCount + 1 : 0;
  const secondaryMeta = mergedContentComponentProps?.secondaryMeta ?? null;
  const detailReputationState = showReputation && !news?.isPage ? getReputationState(news, { t }) : null;
  // Page rows should not recalculate reputation independently; only the
  // primary news item owns the status displayed in detail.
  const defaultSecondaryMeta = secondaryMeta ?? (
    <>
      {detailReputationState ? (
        <span className={secondaryMetaClasses.statusGroup}>
          <NewsReputationBadge news={news} t={t} state={detailReputationState} />
          {detailReputationState.updatedLabel ? <span className={secondaryMetaClasses.updated}>{detailReputationState.updatedLabel}</span> : null}
        </span>
      ) : null}
      {pageLabel ? <span className={secondaryMetaClasses.pages}>{pageLabel}</span> : null}
      {!pageLabel && totalPages > 1 ? <span className={secondaryMetaClasses.pages}>{t("post.pagesCount", { count: totalPages }, `${totalPages} pages`)}</span> : null}
    </>
  );

  return (
    <section className={styles.miniBlock} aria-label={t("post.newsContentAria", {}, "Contenido de la noticia")}>
      <div className={styles.miniHeaderRow}>
        <PostItemHeader
          classes={headerClasses}
          onOpenProfile={onOpenProfile}
          profile={resolvedUser ?? news}
          profileAriaLabel={t("aria.openProfileAria", { name: displayName || handle || "the account" }, `Open profile of ${displayName || handle || "the account"}`)}
          displayName={displayName}
          handle={handle}
          timeLabel={timestampLabel}
          showTime={Boolean(timestampLabel)}
          clickableAuthor
          renderAvatar={() =>
            renderPostAvatar({
              avatarUrl,
              displayName,
              handle,
              ...avatarClasses,
            })
          }
          renderSecondary={defaultSecondaryMeta ? () => defaultSecondaryMeta : undefined}
        />

        {showMenu ? (
          <div className={styles.miniMenuWrapper}>
            <PostItemSecondaryMenu type="news" item={news} />
          </div>
        ) : null}
      </div>

      {news.text ? <p className={styles.miniText}>{news.text}</p> : null}
      {mediaItems.length ? (
        <PostItemMediaGrid
          mediaItems={mediaItems}
          classes={DETAIL_MEDIA_CLASSES}
          onMediaSelect={(event, index) => onMediaSelect?.(mediaItems[index])}
          mediaPlaybackState={mediaPlaybackState}
          onMediaPlaybackStateChange={onMediaPlaybackStateChange}
          controlsVariant={isCompact ? "label" : "full"}
        />
      ) : null}
      {links.length ? (
        <PostItemLinkPreviews
          links={links}
          onLinkClick={(event) => event.stopPropagation()}
          maxItems={1}
        />
      ) : null}
      <PostCommunityNote
        news={news}
        onClick={(event) => event.stopPropagation()}
        onOpenContribution={onOpenContributionSection}
      />
      {absoluteTimestampLabel ? (
        <time className={styles.miniAbsoluteTime} dateTime={publishedAt ?? undefined}>{absoluteTimestampLabel}</time>
      ) : null}

      {showActions ? (
        <div className={styles.miniActionsRow}>
          <PostItemActions
            item={news}
            actionItems={buildPostItemActions("news")}
            stats={news.stats}
            onReply={handleOpenReplyModal}
            layout={mergedContentComponentProps?.contentActionsLayout ?? "horizontal"}
            replyActive={false}
            showSave={true}
            {...contributionShortcutProps}
          />
        </div>
      ) : null}
    </section>
  );
}