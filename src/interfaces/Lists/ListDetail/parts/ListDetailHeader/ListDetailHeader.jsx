import IconButton from "../../../../../components/uiUtils/IconButton";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import { getListDisplayName } from "../../../../../shared/utils/listLocalization";
import ListContextMenu from "../../../parts/ListContextMenu/ListContextMenu";
import styles from "../../ListDetail.module.css";

export default function ListDetailHeader({
  list,
  metaLabel,
  isMenuOpen,
  permissions,
  onBack,
  onOpenMenu,
  onEditList,
  onDeleteList,
  onRemoveSavedList,
  onAddNewsToList,
}) {
  const { t } = useI18n();
  const displayName = getListDisplayName(list, t);
  return (
    <header className={styles.detailHeader}>
      <IconButton
        className={styles.backButton}
        icon="fa-solid fa-arrow-left"
        label={t("lists.backToLists", {}, "Volver a tus listas")}
        onClick={onBack}
      />
      <div className={styles.headerContent}>
        <div className={styles.headerTopRow}>
          <div className={styles.headerText}>
            <h1 className={styles.detailTitle}>{displayName}</h1>
            <p className={styles.detailMeta}>{metaLabel}</p>
          </div>

          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.listEntryMenuButton}
              aria-label={t("common.moreOptions", {}, "Abrir menú de opciones")}
              aria-expanded={isMenuOpen}
              onClick={(event) => {
                event.stopPropagation();
                onOpenMenu?.(list);
              }}
            >
              <i className="fa-solid fa-ellipsis-vertical"></i>
            </button>

            {isMenuOpen && (
              <ListContextMenu
                list={list}
                permissions={permissions}
                onAddNews={onAddNewsToList}
                onEdit={onEditList}
                onDelete={onDeleteList}
                onRemoveSaved={onRemoveSavedList}
                className={styles.contextMenu}
                itemClassName={styles.contextMenuItem}
                dangerItemClassName={styles.contextMenuItemDanger}
              />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
