import { getLinkLabel } from "../../../../shared/utils/links";
import { buildListPreviewModel } from "../../Listas.logic";
import useListPermissions from "../../hooks/useListPermissions";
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
  const { previewPost, previewLineClamp, canShowMediaPreview, metaLabel } = buildListPreviewModel(list);
  const { isWatchLater, canEdit, canDelete, canRemoveSaved, canAddNews } = useListPermissions(list);

  return (
    <article className={styles.listEntry}>
      <button type="button" className={styles.listEntryButton} onClick={() => onOpenList(list.id)} aria-label={`Abrir la lista ${list.name}`}>
        <div className={styles.listEntryContent}>
          <div className={styles.listHeader}>
            <div className={styles.listInfo}>
              <h3 className={styles.listTitle}>{list.name}</h3>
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
                    aria-label={isWatchLater ? "Lista no disponible para eliminar" : `Seleccionar ${list.name}`}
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
                    aria-label={`Acciones para ${list.name}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleMenu(list);
                    }}
                  >
                    <i className="fa-solid fa-ellipsis" aria-hidden="true"></i>
                  </button>
                  {isMenuOpen && (
                    <div className={styles.contextMenu} role="menu">
                      {canAddNews && <button type="button" className={styles.contextMenuItem} onClick={(e) => { e.stopPropagation(); onAddNews(list); }}><i className="fa-solid fa-circle-plus"></i> Añadir Post</button>}
                      {canEdit && <button type="button" className={styles.contextMenuItem} onClick={(e) => { e.stopPropagation(); onEdit(list); }}><i className="fa-solid fa-pen"></i> Editar</button>}
                      {canDelete && <button type="button" className={styles.contextMenuItemDanger} onClick={(e) => { e.stopPropagation(); onDelete(list); }}><i className="fa-solid fa-trash"></i> Eliminar</button>}
                      {canRemoveSaved && <button type="button" className={styles.contextMenuItemDanger} onClick={(e) => { e.stopPropagation(); onRemoveSaved(list); }}><i className="fa-solid fa-xmark"></i> Quitar de guardadas</button>}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
          <div className={styles.previewFrame}>
            {previewPost ? (
              <>
                <div className={styles.previewHeadline}>
                  <span className={styles.previewSource}>{previewPost.displayName}</span>
                  <span className={styles.previewHandle}>{previewPost.handle}</span>
                </div>
                <p className={styles.previewExcerpt} style={{ WebkitLineClamp: previewLineClamp }}>{previewPost.text}</p>
                {canShowMediaPreview && (
                  <div className={styles.previewMedia} aria-hidden>
                    {previewPost.media && <div className={styles.previewImage} style={{ backgroundImage: `url(${previewPost.media})` }} />}
                    {previewPost.video && <div className={styles.previewVideoPlaceholder}><i className="fa-solid fa-video"></i><span>Video</span></div>}
                    {Array.isArray(previewPost.links) && previewPost.links.length > 0 && (
                      <div className={styles.previewLinks}>
                        {previewPost.links.slice(0, 2).map((link) => {
                          const label = getLinkLabel(link);
                          return label ? <span key={label} className={styles.previewLinkItem}>{label}</span> : null;
                        })}
                      </div>
                    )}
                  </div>
                )}
                <span className={styles.previewHint}>Abrir lista completa</span>
              </>
            ) : (
              <span className={styles.previewEmpty}>Aún no hay publicaciones guardadas</span>
            )}
          </div>
        </div>
      </button>
    </article>
  );
}
