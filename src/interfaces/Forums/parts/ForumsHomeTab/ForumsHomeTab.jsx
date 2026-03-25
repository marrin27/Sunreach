import { FEED_ITEM_TYPE, FeedItemList } from "../../../../components/feeds";
import EntityFilterBar from "../../../../components/uiUtils/EntityFilterBar";
import ContextNoticeBar from "../../../../components/uiUtils/ContextNoticeBar";
import styles from "./ForumsHomeTab.module.css";

export default function ForumsHomeTab({
  activeForumFeed,
  activeForumFeedId,
  feedForumItems,
  handleSelectTab,
  homeFeedPosts,
  setActiveForumFeedId,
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
          handleSelectTab("mis-foros");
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
        type={FEED_ITEM_TYPE.post}
        items={homeFeedPosts}
        isLoading={false}
        error={null}
        emptyMessage="Aún no hay noticias en tus foros."
      />
    </section>
  );
}
