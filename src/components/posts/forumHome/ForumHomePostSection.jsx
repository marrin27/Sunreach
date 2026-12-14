import { POST_ITEM_TYPE, PostItemList } from "../index";
import EntityFilterBar from "../../bars/EntityFilterBar";
import ContextNoticeBar from "../../bars/ContextNoticeBar";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./ForumHomePostSection.module.css";

/**
 * Renders the forum-filtered post section used on the Home surface.
 *
 * The section owns only filter UI and notice rendering; post item behavior
 * still comes from the injected behavior contract so forum Home rows open
 * through the same routing rules as other posts.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function ForumHomePostSection({
  activeForumPost,
  activeForumPostId,
  postForumItems,
  isLoadingForumItems = false,
  setActiveForumPostId,
  handleSelectForumsTab,
  homePostNews,
  isLoading = false,
  loadMore = null,
  emptyMessage,
  emptyDescription,
  emptyIcon,
  emptyIconLabel,
  emptyActionLabel,
  onEmptyAction,
  onOpenProfile,
  postBehaviorContract,
}) {
  const { t } = useI18n();
  return (
    <section className={styles.homeTab}>
      <EntityFilterBar
        items={postForumItems}
        activeId={activeForumPostId}
        onToggle={(forumId) => setActiveForumPostId((current) => (current === forumId ? null : forumId))}
        actionLabel={t("tabs.forums", {}, "Forums")}
        actionIcon="fa-solid fa-comments"
        onAction={() => {
          setActiveForumPostId(null);
          handleSelectForumsTab?.("mis-forums");
        }}
        emptyLabel={t("forums.noForumsLabel", {}, "You don't belong to any forums yet.")}
        isLoading={isLoadingForumItems}
        mediaVariant="banner"
      />

      {activeForumPost ? (
        <ContextNoticeBar
          text={
            <>
              {t("home.showingNewsFrom", {}, "Showing news from")} <strong>{activeForumPost.title}</strong>.
            </>
          }
          actionLabel={t("home.removeFilterLabel", {}, "Remove filter")}
          actionAriaLabel={t("forums.removePublicationFilter", {}, "Remove publication filter")}
          onAction={() => setActiveForumPostId(null)}
        />
      ) : null}

      <PostItemList
        type={POST_ITEM_TYPE.news}
        items={homePostNews}
        isLoading={isLoading}
        error={null}
        loadMore={loadMore}
        emptyMessage={emptyMessage}
        emptyDescription={emptyDescription}
        emptyIcon={emptyIcon}
        emptyIconLabel={emptyIconLabel}
        emptyActionLabel={emptyActionLabel}
        onEmptyAction={onEmptyAction}
        onOpenProfile={onOpenProfile}
        postBehaviorContract={postBehaviorContract}
      />
    </section>
  );
}
