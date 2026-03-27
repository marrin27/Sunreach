import { FEED_ITEM_TYPE, FeedItemList } from "../index";
import EntityFilterBar from "../../uiUtils/EntityFilterBar";
import ContextNoticeBar from "../../uiUtils/ContextNoticeBar";
import styles from "./ForumHomeFeedSection.module.css";

export default function ForumHomeFeedSection({
  activeForumFeed,
  activeForumFeedId,
  feedForumItems,
  setActiveForumFeedId,
  handleSelectForumsTab,
  homeFeedNews,
  emptyMessage,
  onOpenProfile,
}) {
  return (
    <section className={styles.homeTab}>
      <EntityFilterBar
        items={feedForumItems}
        activeId={activeForumFeedId}
        onToggle={(forumId) => setActiveForumFeedId((current) => (current === forumId ? null : forumId))}
        actionLabel="Foros"
        actionIcon="fa-solid fa-comments"
        onAction={() => {
          setActiveForumFeedId(null);
          handleSelectForumsTab?.("mis-foros");
        }}
        emptyLabel="Aún no perteneces a foros."
        mediaVariant="banner"
      />

      {activeForumFeed ? (
        <ContextNoticeBar
          text={
            <>
              Mostrando publicaciones de <strong>{activeForumFeed.title}</strong>.
            </>
          }
          actionLabel="Quitar filtro"
          actionAriaLabel="Quitar filtro de publicaciones"
          onAction={() => setActiveForumFeedId(null)}
        />
      ) : null}

      <FeedItemList
        type={FEED_ITEM_TYPE.news}
        items={homeFeedNews}
        isLoading={false}
        error={null}
        emptyMessage={emptyMessage ?? "Aún no hay noticias en tus foros."}
        onOpenProfile={onOpenProfile}
      />
    </section>
  );
}
