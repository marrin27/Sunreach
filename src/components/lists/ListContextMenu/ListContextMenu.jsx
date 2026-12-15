import { useI18n } from "@/i18n/I18nContext";

/**
 * Context menu shared by list overview and list detail.
 *
 * Permission flags are computed outside this component so menu rendering stays
 * consistent across surfaces without duplicating ownership/system-list rules.
 *
 * @param {Object} props - Menu props.
 * @param {Object} props.list - List entity.
 * @param {Object} props.permissions - Allowed actions.
 * @param {Function} props.onAddPost - Starts add-news flow.
 * @param {Function} props.onEdit - Opens edit modal.
 * @param {Function} props.onDelete - Requests delete confirmation.
 * @param {Function} props.onRemoveSaved - Requests saved-list removal.
 * @param {string} props.className - Menu class name.
 * @param {string} props.itemClassName - Standard item class name.
 * @param {string} props.dangerItemClassName - Destructive item class name.
 * @returns {import("react").ReactElement} List context menu.
 */
export default function ListContextMenu({
  list,
  permissions,
  onAddPost,
  onEdit,
  onDelete,
  onRemoveSaved,
  className,
  itemClassName,
  dangerItemClassName,
}) {
  const { t } = useI18n();
  const { canAddNews, canEdit, canDelete, canRemoveSaved } = permissions;

  return (
    <div className={className} role="menu">
      {canAddNews && onAddPost && (
        <button
          type="button"
          className={itemClassName}
          onClick={(event) => {
            event.stopPropagation();
            onAddPost?.(list);
          }}
        >
          <i className="fa-solid fa-circle-plus"></i> {t("profile.addPost", {}, "Add Post")}
        </button>
      )}

      {canEdit && onEdit && (
        <button
          type="button"
          className={itemClassName}
          onClick={(event) => {
            event.stopPropagation();
            onEdit?.(list);
          }}
        >
          <i className="fa-solid fa-pen"></i> {t("buttons.edit", {}, "Edit")}
        </button>
      )}

      {canDelete && onDelete && (
        <button
          type="button"
          className={dangerItemClassName}
          onClick={(event) => {
            event.stopPropagation();
            onDelete?.(list);
          }}
        >
          <i className="fa-solid fa-trash"></i> {t("buttons.delete", {}, "Delete")}
        </button>
      )}

      {canRemoveSaved && onRemoveSaved && (
        <button
          type="button"
          className={dangerItemClassName}
          onClick={(event) => {
            event.stopPropagation();
            onRemoveSaved?.(list);
          }}
        >
          <i className="fa-solid fa-xmark"></i> {t("lists.removeSavedList", {}, "Remove saved list")}
        </button>
      )}
    </div>
  );
}
