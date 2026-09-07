import { FEED_ITEM_TYPE, FeedItemList } from "../index";
import EntityFilterBar from "../../bars/EntityFilterBar/EntityFilterBar";
import ContextNoticeBar from "../../bars/ContextNoticeBar";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./ForumHomeFeedSection.module.css";

/**
 * Renders the forum-filtered feed section used on the Home surface.
 *
 * The section owns only filter UI and notice rendering; feed item behavior
 * still comes from the injected behavior contract so forum Home rows open
 * through the same routing rules as other feeds.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function ForumHomeFeedSection({
  activeForumFeed,
  activeForumFeedId,
  feedForumItems,
  setActiveForumFeedId,
  handleSelectForumsTab,
  homeFeedNews,
  emptyMessage,
  emptyDescription,
  emptyIcon,
  emptyIconLabel,
  emptyActionLabel,
  onEmptyAction,
  onOpenProfile,
  feedBehaviorContract,
}) {
  const { t } = useI18n();
  return (
    <section className={styles.homeTab}>
      <EntityFilterBar
        items={feedForumItems}
        activeId={activeForumFeedId}
        onToggle={(forumId) => setActiveForumFeedId((current) => (current === forumId ? null : forumId))}
        actionLabel={t("tabs.forums", {}, "Forums")}
        actionIcon="fa-solid fa-comments"
        onAction={() => {
          setActiveForumFeedId(null);
          handleSelectForumsTab?.("mis-forums");
        }}
        emptyLabel={t("forums.noForumsLabel", {}, "You don't belong to any forum yet.")}
        mediaVariant="banner"
      />

      {activeForumFeed ? (
        <ContextNoticeBar
          text={
            <>
              {t("common.of", { name: activeForumFeed.title }, "Mostrando publicaciones de")} <strong>{activeForumFeed.title}</strong>.
            </>
          }
          actionLabel={t("home.removeFilterLabel", {}, "Remove filter")}
          actionAriaLabel={t("forums.removePublicationFilter", {}, "Remove filter de publicaciones")}
          onAction={() => setActiveForumFeedId(null)}
        />
      ) : null}

      <FeedItemList
        type={FEED_ITEM_TYPE.news}
        items={homeFeedNews}
        isLoading={false}
        error={null}
        emptyMessage={emptyMessage}
        emptyDescription={emptyDescription}
        emptyIcon={emptyIcon}
        emptyIconLabel={emptyIconLabel}
        emptyActionLabel={emptyActionLabel}
        onEmptyAction={onEmptyAction}
        onOpenProfile={onOpenProfile}
        feedBehaviorContract={feedBehaviorContract}
      />
    </section>
  );
}
