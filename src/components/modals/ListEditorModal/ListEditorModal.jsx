import EntityEditorModal, { EntityEditorForm } from "../EntityEditorModal";
import { LIMITS } from "../../../shared/config/constants";

export default function ListEditorModal({
  isOpen,
  title,
  values,
  onChange,
  onCancel,
  onConfirm,
  confirmLabel,
}) {
  if (!isOpen) {
    return null;
  }

  const safeValues = {
    name: "",
    description: "",
    visibility: "public",
    ...values,
  };
  const isNameEmpty = !safeValues.name?.trim();

  const fields = [
    {
      id: "list-title",
      type: "text",
      label: "Título",
      value: safeValues.name,
      maxLength: LIMITS.listTitleMaxLength,
      onChange: (event) =>
        onChange?.({ ...safeValues, name: event.target.value }),
      layout: "standard",
      errorText: isNameEmpty ? "El titulo no se puede dejar vacio." : "",
    },
    {
      id: "list-description",
      type: "textarea",
      label: "Descripción",
      value: safeValues.description,
      maxLength: LIMITS.listDescriptionMaxLength,
      onChange: (event) =>
        onChange?.({ ...safeValues, description: event.target.value }),
    },
    {
      id: "list-visibility",
      type: "radio",
      label: "Privacidad",
      name: "list-visibility",
      value: safeValues.visibility,
      onChange: (event) =>
        onChange?.({ ...safeValues, visibility: event.target.value }),
      options: [
        { id: "visibility-public", value: "public", label: "Pública" },
        { id: "visibility-private", value: "private", label: "Privada" },
      ],
    },
  ];

  return (
    <EntityEditorModal
      isOpen={isOpen}
      title={title}
      titleId="list-editor-modal-title"
      onRequestClose={onCancel}
      primaryAction={{
        label: confirmLabel,
        onClick: onConfirm,
        disabled: isNameEmpty,
      }}
      secondaryAction={{
        label: "Cancelar",
        onClick: onCancel,
      }}
    >
      <EntityEditorForm fields={fields} />
    </EntityEditorModal>
  );
}
