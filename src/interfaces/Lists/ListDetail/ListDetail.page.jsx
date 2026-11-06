import { useMemo, useState } from "react";

import styles from "./ListDetail.module.css";
import { LIST_LIMITS } from "@/features/lists/model/listLimits";
import { useI18n } from "@/i18n/I18nContext";
import { useListDetailContext } from "../contexts/ListDetailContext";
import { buildListMetaLabel, getListPermissions } from "../model/listPermissionsModel";
import ListDetailHeader from "./parts/ListDetailHeader/ListDetailHeader";
import ListDetailNews from "./parts/ListDetailNews/ListDetailNews";
import { toPublishedTimestamp } from "@/contracts/dateResolution";

/**
 * Renders the detailed view for one list.
 *
 * The layout mirrors TrendDetail: fixed header, clean description area, and a
 * full-column news timeline. Sorting is local display state and does not mutate
 * the list's original news order.
 *
 * @param {Object} props - Detail props.
 * @param {Object|null} props.list - Active list entity.
 * @returns {import("react").ReactElement|null} List detail screen.
 */
export default function ListDetail({ list }) {
  const { t } = useI18n();
  const {
    onBack,
    postBehaviorContract,
    onEditNews,
    onOpenMenu,
    onEditList,
    onDeleteList,
    onRemoveSavedList,
    onAddNewsToList,
    openMenuListId,
  } = useListDetailContext();

  const [sortMode, setSortMode] = useState("added-desc");

  const limitedNews = useMemo(
    () =>
      Array.isArray(list?.news)
        ? list.news.slice(0, LIST_LIMITS.newsMaxCount)
        : [],
    [list?.news]
  );

  const sortedNews = useMemo(() => {
    const base = [...(Array.isArray(list?.news) ? list.news : [])];

    // Sort only the cloned display array. The repository/list context keeps the
    // canonical saved order unchanged for manual and add-news flows.
    switch (sortMode) {
      case "recent":
        return base.sort((a, b) => toPublishedTimestamp(b) - toPublishedTimestamp(a)).slice(0, LIST_LIMITS.newsMaxCount);
      case "oldest":
        return base.sort((a, b) => toPublishedTimestamp(a) - toPublishedTimestamp(b)).slice(0, LIST_LIMITS.newsMaxCount);
      case "added-asc":
        return base.slice(0, LIST_LIMITS.newsMaxCount);
      case "added-desc":
        return base.slice().reverse().slice(0, LIST_LIMITS.newsMaxCount);
      case "popular":
        return base.sort((a, b) => {
          const aMetric = a.stats?.likes ?? 0;
          const bMetric = b.stats?.likes ?? 0;
          return bMetric - aMetric;
        }).slice(0, LIST_LIMITS.newsMaxCount);
      case "manual":
      default:
        return base.slice(0, LIST_LIMITS.newsMaxCount);
    }
  }, [list?.news, sortMode]);

  if (!list) {
    return null;
  }

  const metaLabel = buildListMetaLabel({ ...list, news: limitedNews }, t);
  const permissions = getListPermissions(list);
  const isMenuOpen = openMenuListId === list.id;

  const descriptionParagraphs = (list.description || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section className={styles.detailMain} aria-label={t("lists.detailOf", { name: list.name }, `Detalle de ${list.name}`)}>
      <ListDetailHeader
        list={list}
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
            <p key={`${list.id}-paragraph-${index}`}>{paragraph}</p>
          ))
        ) : (
          <p className={styles.detailBodyFallback}>{t("lists.noDescription", {}, "This list doesn't have a description yet.")}</p>
        )}
      </div>

      <ListDetailNews
        listName={list.name}
        hasNews={limitedNews.length > 0}
        news={sortedNews}
        sortMode={sortMode}
        onSortChange={setSortMode}
        postBehaviorContract={postBehaviorContract}
        onEditNews={onEditNews}
      />
    </section>
  );
}
