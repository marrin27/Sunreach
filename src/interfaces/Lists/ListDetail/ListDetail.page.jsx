import { useMemo, useState } from "react";

import styles from "./ListDetail.module.css";
import { LIST_LIMITS } from "../../../features/lists/model/listLimits";
import { useI18n } from "../../../contexts/I18nContext";
import { useListDetailContext } from "../contexts/ListDetailContext";
import { buildListMetaLabel, getListPermissions } from "../model/listPermissionsModel";
import ListDetailHeader from "./parts/ListDetailHeader/ListDetailHeader";
import ListDetailNews from "./parts/ListDetailNews/ListDetailNews";
import { toNewsTimestamp } from "../../../repositories/shared/dateContract";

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
    feedBehaviorContract,
    onEditNews,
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
    news: [],
    description: "",
  };

  const limitedNews = useMemo(
    () =>
      Array.isArray(safeList.news)
        ? safeList.news.slice(0, LIST_LIMITS.newsMaxCount)
        : [],
    [safeList.news]
  );

  const metaLabel = buildListMetaLabel({ ...safeList, news: limitedNews }, t);
  const permissions = getListPermissions(safeList);
  const isMenuOpen = openMenuListId === safeList.id;
  const [sortMode, setSortMode] = useState("added-desc");

  const sortedNews = useMemo(() => {
    const base = [...limitedNews];

    // Sort only the cloned display array. The repository/list context keeps the
    // canonical saved order unchanged for manual and add-news flows.
    switch (sortMode) {
      case "recent":
        return base.sort((a, b) => toNewsTimestamp(b) - toNewsTimestamp(a));
      case "oldest":
        return base.sort((a, b) => toNewsTimestamp(a) - toNewsTimestamp(b));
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
  }, [limitedNews, sortMode]);

  if (!hasList) {
    return null;
  }

  const descriptionParagraphs = (safeList.description || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section className={styles.detailMain} aria-label={t("lists.detailOf", { name: safeList.name }, `Detalle de ${safeList.name}`)}>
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
          <p className={styles.detailBodyFallback}>{t("lists.noDescription", {}, "Esta lista todav\u00eda no tiene descripci\u00f3n.")}</p>
        )}
      </div>

      <ListDetailNews
        listName={safeList.name}
        hasNews={limitedNews.length > 0}
        news={sortedNews}
        sortMode={sortMode}
        onSortChange={setSortMode}
        feedBehaviorContract={feedBehaviorContract}
        onEditNews={onEditNews}
      />
    </section>
  );
}
