import { useMemo, useState } from "react";

import styles from "./ListDetail.module.css";
import { LIMITS } from "../../../shared/constants/constants";
import { useListDetailContext } from "../../../shared/contexts/ListDetailContext";
import { buildListMetaLabel, getListPermissions } from "../listActions.helpers";
import ListDetailHeader from "./parts/ListDetailHeader/ListDetailHeader";
import ListDetailPosts from "./parts/ListDetailPosts/ListDetailPosts";

/**
 * Encapsula la vista detallada de una lista reutilizando la disposición
 * del TrendDetail: cabecera fija, descripción y cronología de posts que
 * ocupan toda la columna principal.
 */
export default function ListDetail({ list }) {
  const {
    onBack,
    onSelectPost,
    onOpenDiscussion,
    onEditPost,
    onOpenMenu,
    onEditList,
    onDeleteList,
    onRemoveSavedList,
    onAddNewsToList,
    openMenuListId,
  } = useListDetailContext();

  const hasList = Boolean(list);
  const safeList = list ?? {
    id: "",
    name: "",
    createdBy: {},
    visibility: "public",
    posts: [],
    description: "",
  };

  const limitedPosts = useMemo(
    () =>
      Array.isArray(safeList.posts)
        ? safeList.posts.slice(0, LIMITS.listPostsMaxCount)
        : [],
    [safeList.posts]
  );

  const metaLabel = buildListMetaLabel({ ...safeList, posts: limitedPosts });
  const permissions = getListPermissions(safeList);
  const isMenuOpen = openMenuListId === safeList.id;
  const [sortMode, setSortMode] = useState("added-desc");

  const sortedPosts = useMemo(() => {
    const base = [...limitedPosts];
    const getPostedAtTimestamp = (post) => Date.parse(post.postedAt) || 0;

    switch (sortMode) {
      case "recent":
        return base.sort((a, b) => getPostedAtTimestamp(b) - getPostedAtTimestamp(a));
      case "oldest":
        return base.sort((a, b) => getPostedAtTimestamp(a) - getPostedAtTimestamp(b));
      case "added-asc":
        return base;
      case "added-desc":
        return base.reverse();
      case "popular":
        return base.sort((a, b) => {
          const aMetric = a.stats?.likes ?? 0;
          const bMetric = b.stats?.likes ?? 0;
          return bMetric - aMetric;
        });
      case "manual":
      default:
        return base;
    }
  }, [limitedPosts, sortMode]);

  if (!hasList) {
    return null;
  }

  const descriptionParagraphs = (safeList.description || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section className={styles.detailMain} aria-label={`Detalle de ${safeList.name}`}>
      <ListDetailHeader
        list={safeList}
        metaLabel={metaLabel}
        isMenuOpen={isMenuOpen}
        permissions={permissions}
        onBack={onBack}
        onOpenMenu={onOpenMenu}
        onEditList={onEditList}
        onDeleteList={onDeleteList}
        onRemoveSavedList={onRemoveSavedList}
        onAddNewsToList={onAddNewsToList}
      />

      <div className={styles.detailBody}>
        {descriptionParagraphs.length > 0 ? (
          descriptionParagraphs.map((paragraph, index) => (
            <p key={`${safeList.id}-paragraph-${index}`}>{paragraph}</p>
          ))
        ) : (
          <p className={styles.detailBodyFallback}>Esta lista todavía no tiene descripción.</p>
        )}
      </div>

      <ListDetailPosts
        listName={safeList.name}
        hasPosts={limitedPosts.length > 0}
        posts={sortedPosts}
        sortMode={sortMode}
        onSortChange={setSortMode}
        onSelectPost={onSelectPost}
        onOpenDiscussion={onOpenDiscussion}
        onEditPost={onEditPost}
      />
    </section>
  );
}
