import IconButton from "../../../../../components/uiUtils/IconButton";
import { useI18n } from "../../../../../contexts/I18nContext";
import { getListDisplayName } from "../../../../../features/lists/model/listFormatting";
import ListContextMenu from "../../../parts/ListContextMenu/ListContextMenu";
import styles from "./ListDetailHeader.module.css";

/**
 * Fixed header for list detail.
 *
 * The context menu receives precomputed permissions so this header remains a UI
 * boundary and does not duplicate list ownership rules.
 *
 * @param {Object} props - Header props.
 * @param {Object} props.list - Active list entity.
 * @param {string} props.metaLabel - Creator/visibility/news count label.
 * @param {boolean} props.isMenuOpen - Whether the context menu is open.
 * @param {Object} props.permissions - Menu permission flags.
 * @param {Function} props.onBack - Back callback.
 * @param {Function} props.onOpenMenu - Menu toggle callback.
 * @param {Function} props.onEditList - Edit callback.
 * @param {Function} props.onDeleteList - Delete callback.
 * @param {Function} props.onRemoveSavedList - Remove saved-list callback.
 * @param {Function} props.onAddNewsToList - Add-news callback.
 * @returns {import("react").ReactElement} List detail header.
 */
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
        label={t("lists.backToLists")}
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
              aria-label={t("common.moreOptions")}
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
