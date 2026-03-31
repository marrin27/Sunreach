import { useI18n } from "../../../../shared/contexts/I18nContext";

export default function ListContextMenu({
  list,
  permissions,
  onAddNews,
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
      {canAddNews && (
        <button
          type="button"
          className={itemClassName}
          onClick={(event) => {
            event.stopPropagation();
            onAddNews?.(list);
          }}
        >
          <i className="fa-solid fa-circle-plus"></i> {t("profile.addNews", {}, "Añadir News")}
        </button>
      )}

      {canEdit && (
        <button
          type="button"
          className={itemClassName}
          onClick={(event) => {
            event.stopPropagation();
            onEdit?.(list);
          }}
        >
          <i className="fa-solid fa-pen"></i> {t("buttons.edit", {}, "Editar")}
        </button>
      )}

      {canDelete && (
        <button
          type="button"
          className={dangerItemClassName}
          onClick={(event) => {
            event.stopPropagation();
            onDelete?.(list);
          }}
        >
          <i className="fa-solid fa-trash"></i> {t("buttons.delete", {}, "Eliminar")}
        </button>
      )}

      {canRemoveSaved && (
        <button
          type="button"
          className={dangerItemClassName}
          onClick={(event) => {
            event.stopPropagation();
            onRemoveSaved?.(list);
          }}
        >
          <i className="fa-solid fa-xmark"></i> {t("lists.removeSavedList", {}, "Quitar lista de guardadas")}
        </button>
      )}
    </div>
  );
}
