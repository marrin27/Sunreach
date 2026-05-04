import { getLinkLabel } from "../../../../features/lists/feature-data/linkLabels";
import { getListDisplayName } from "../../../../features/lists/feature-data/listFormatting";
import { useI18n } from "../../../../contexts/I18nContext";
import { buildListPreviewModel } from "../../feature-data/listPreviewModel";
import { getListPermissions } from "../../feature-data/listPermissions";
import ListContextMenu from "../ListContextMenu/ListContextMenu";
import styles from "./ListsOverviewItem.module.css";

export default function ListsOverviewItem({
  list,
  isBulkDeleteMode,
  isSelected,
  isMenuOpen,
  onOpenList,
  onToggleSelection,
  onToggleMenu,
  onAddNews,
  onEdit,
  onDelete,
  onRemoveSaved,
}) {
  const { t } = useI18n();
  const displayName = getListDisplayName(list, t);
  const { previewNews, previewLineClamp, canShowMediaPreview, metaLabel } = buildListPreviewModel(list, t);
  const { isWatchLater, ...menuPermissions } = getListPermissions(list);
  const handleOpenList = () => onOpenList(list.routeId ?? list.id);

  return (
    <article className={styles.listEntry}>
      <div
        role="button"
        tabIndex={0}
        className={styles.listEntryButton}
        onClick={handleOpenList}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          handleOpenList();
        }}
        aria-label={t("lists.openList", { name: displayName }, `Abrir la lista ${displayName}`)}
      >
        <div className={styles.listEntryContent}>
          <div className={styles.listHeader}>
            <div className={styles.listInfo}>
              <h3 className={styles.listTitle}>{displayName}</h3>
              <p className={styles.listMeta}>{metaLabel}</p>
            </div>
            <div className={styles.listHeaderActions}>
              {isBulkDeleteMode ? (
                <label className={styles.listEntryCheckbox} onClick={(event) => event.stopPropagation()}>
                  <input
                    type="checkbox"
                    className={styles.listEntryCheckboxInput}
                    checked={isSelected}
                    disabled={isWatchLater}
                    onChange={() => onToggleSelection(list)}
                    aria-label={isWatchLater ? t("lists.unavailableForDelete", {}, "Lista no disponible para eliminar") : t("lists.selectList", { name: displayName }, `Seleccionar ${displayName}`)}
                  />
                  <span className={styles.listEntryCheckboxIndicator}></span>
                </label>
              ) : (
                <>
                  <button
                    type="button"
                    className={styles.listEntryMenuButton}
                    aria-haspopup="menu"
                    aria-expanded={isMenuOpen}
                    aria-label={t("lists.actionsFor", { name: displayName }, `Acciones para ${displayName}`)}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleMenu(list);
                    }}
                  >
                    <i className="fa-solid fa-ellipsis" aria-hidden="true"></i>
                  </button>
                  {isMenuOpen && (
                    <ListContextMenu
                      list={list}
                      permissions={menuPermissions}
                      onAddNews={onAddNews}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onRemoveSaved={onRemoveSaved}
                      className={styles.contextMenu}
                      itemClassName={styles.contextMenuItem}
                      dangerItemClassName={styles.contextMenuItemDanger}
                    />
                  )}
                </>
              )}
            </div>
          </div>
          <div className={styles.previewFrame}>
            {previewNews ? (
              <>
                <div className={styles.previewHeadline}>
                  <span className={styles.previewSource}>{previewNews.displayName}</span>
                  <span className={styles.previewHandle}>{previewNews.handle}</span>
                </div>
                <p className={styles.previewExcerpt} style={{ WebkitLineClamp: previewLineClamp }}>{previewNews.text}</p>
                {canShowMediaPreview && (
                  <div className={styles.previewMedia} aria-hidden>
                    {previewNews.media && <div className={styles.previewImage} style={{ backgroundImage: `url(${previewNews.media})` }} />}
                    {previewNews.video && <div className={styles.previewVideoPlaceholder}><i className="fa-solid fa-video"></i><span>{t("common.video", {}, "Video")}</span></div>}
                    {Array.isArray(previewNews.links) && previewNews.links.length > 0 && (
                      <div className={styles.previewLinks}>
                        {previewNews.links.slice(0, 2).map((link) => {
                          const label = getLinkLabel(link);
                          return label ? <span key={label} className={styles.previewLinkItem}>{label}</span> : null;
                        })}
                      </div>
                    )}
                  </div>
                )}
                <span className={styles.previewHint}>{t("lists.openFullList", {}, "Abrir lista completa")}</span>
              </>
            ) : (
              <span className={styles.previewEmpty}>{t("lists.noSavedPosts", {}, "Aún no hay publicaciones guardadas")}</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
