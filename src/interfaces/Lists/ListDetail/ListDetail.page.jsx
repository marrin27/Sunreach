import { useMemo, useState } from "react";

import styles from "./ListDetail.module.css";
import { LIMITS } from "../../../shared/constants/constants";
import { useI18n } from "../../../shared/contexts/I18nContext";
import { useListDetailContext } from "../contexts/ListDetailContext";
import { buildListMetaLabel, getListPermissions } from "../listActions.helpers";
import ListDetailHeader from "./parts/ListDetailHeader/ListDetailHeader";
import ListDetailNews from "./parts/ListDetailNews/ListDetailNews";

/**
 * Encapsula la vista detallada de una lista reutilizando la disposición
 * del TrendDetail: cabecera fija, descripción y cronología de news que
 * ocupan toda la columna principal.
 */
export default function ListDetail({ list }) {
  const { t } = useI18n();
  const {
    onBack,
    onSelectNews,
    onOpenDiscussion,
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
        ? safeList.news.slice(0, LIMITS.listNewsMaxCount)
        : [],
    [safeList.news]
  );

  const metaLabel = buildListMetaLabel({ ...safeList, news: limitedNews }, t);
  const permissions = getListPermissions(safeList);
  const isMenuOpen = openMenuListId === safeList.id;
  const [sortMode, setSortMode] = useState("added-desc");

  const sortedNews = useMemo(() => {
    const base = [...limitedNews];
    const getPostedAtTimestamp = (news) => Date.parse(news.postedAt) || 0;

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
          <p className={styles.detailBodyFallback}>{t("lists.noDescription", {}, "Esta lista todavía no tiene descripción.")}</p>
        )}
      </div>

      <ListDetailNews
        listName={safeList.name}
        hasNews={limitedNews.length > 0}
        news={sortedNews}
        sortMode={sortMode}
        onSortChange={setSortMode}
        onSelectNews={onSelectNews}
        onOpenDiscussion={onOpenDiscussion}
        onEditNews={onEditNews}
      />
    </section>
  );
}
