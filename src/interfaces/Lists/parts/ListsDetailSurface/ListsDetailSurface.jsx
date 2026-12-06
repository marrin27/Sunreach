import { useI18n } from "@/i18n/I18nContext";
import { ListDetailProvider } from "../../contexts/ListDetailContext";
import ListDetail from "../../ListDetail";
import styles from "../../Lists.module.css";

/**
 * Exported frontend helper for ListsDetailSurface.
 * @returns {*} Module-specific result.
 */
export default function ListsDetailSurface({ list, contextValue }) {
  const { t } = useI18n();

  return (
    <section className={styles.listsMain} aria-label={t("lists.savedListsMainSectionLabel", {}, "Saved lists")}>
      <div className={styles.listsColumn}>
        <div className={[styles.listsScrollArea, styles.detailScrollArea].filter(Boolean).join(" ")}>
          <ListDetailProvider value={contextValue}>
            <ListDetail list={list} />
          </ListDetailProvider>
        </div>
      </div>
    </section>
  );
}
