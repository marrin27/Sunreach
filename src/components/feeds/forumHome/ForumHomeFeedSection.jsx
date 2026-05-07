import { FEED_ITEM_TYPE, FeedItemList } from "../index";
import EntityFilterBar from "../../uiUtils/EntityFilterBar/EntityFilterBar";
import ContextNoticeBar from "../../uiUtils/ContextNoticeBar";
import { useI18n } from "../../../contexts/I18nContext";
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
        actionLabel={t("tabs.forums", {}, "Foros")}
        actionIcon="fa-solid fa-comments"
        onAction={() => {
          setActiveForumFeedId(null);
          handleSelectForumsTab?.("mis-foros");
        }}
        emptyLabel={t("forums.noForumsLabel", {}, "Aún no perteneces a foros.")}
        mediaVariant="banner"
      />

      {activeForumFeed ? (
        <ContextNoticeBar
          text={
            <>
              {t("common.of", { name: activeForumFeed.title }, "Mostrando publicaciones de")} <strong>{activeForumFeed.title}</strong>.
            </>
          }
          actionLabel={t("home.removeFilterLabel", {}, "Quitar filtro")}
          actionAriaLabel={t("forums.removePublicationFilter", {}, "Quitar filtro de publicaciones")}
          onAction={() => setActiveForumFeedId(null)}
        />
      ) : null}

      <FeedItemList
        type={FEED_ITEM_TYPE.news}
        items={homeFeedNews}
        isLoading={false}
        error={null}
        emptyMessage={emptyMessage ?? t("forums.emptyHomeNews")}
        onOpenProfile={onOpenProfile}
        feedBehaviorContract={feedBehaviorContract}
      />
    </section>
  );
}
