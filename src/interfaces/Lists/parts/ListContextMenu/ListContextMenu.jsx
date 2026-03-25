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
          <i className="fa-solid fa-circle-plus"></i> Añadir Post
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
          <i className="fa-solid fa-pen"></i> Editar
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
          <i className="fa-solid fa-trash"></i> Eliminar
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
          <i className="fa-solid fa-xmark"></i> Quitar de guardadas
        </button>
      )}
    </div>
  );
}
