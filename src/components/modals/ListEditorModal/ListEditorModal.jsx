import EntityEditorModal, { EntityEditorForm } from "../EntityEditorModal";
import { LIST_LIMITS } from "../../../features/lists/model/listLimits";
import { useI18n } from "../../../contexts/I18nContext";

/**
 * Renders the create/edit modal for user lists.
 *
 * The modal uses the generic entity editor form but keeps list-specific limits,
 * labels, validation, and visibility semantics here in the Lists domain.
 *
 * @param {Object} props
 * @returns {JSX.Element|null}
 */
export default function ListEditorModal({
  isOpen,
  title,
  values,
  onChange,
  onCancel,
  onConfirm,
  confirmLabel,
}) {
  const { t } = useI18n();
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

  // Field descriptors keep the shared modal generic while allowing Lists to own
  // its validation and i18n labels.
  const fields = [
    {
      id: "list-title",
      type: "text",
      label: t("lists.editor.fieldName", {}, "Título"),
      value: safeValues.name,
      maxLength: LIST_LIMITS.titleMaxLength,
      onChange: (event) =>
        onChange?.({ ...safeValues, name: event.target.value }),
      errorText: isNameEmpty ? t("lists.errors.titleRequired", {}, "El titulo no se puede dejar vacio.") : "",
    },
    {
      id: "list-description",
      type: "textarea",
      label: t("lists.editor.fieldDescription", {}, "Descripción"),
      value: safeValues.description,
      maxLength: LIST_LIMITS.descriptionMaxLength,
      onChange: (event) =>
        onChange?.({ ...safeValues, description: event.target.value }),
    },
    {
      id: "list-visibility",
      type: "radio",
      label: t("lists.editor.fieldPrivacy", {}, "Privacidad"),
      name: "list-visibility",
      value: safeValues.visibility,
      onChange: (event) =>
        onChange?.({ ...safeValues, visibility: event.target.value }),
      options: [
        { id: "visibility-public", value: "public", label: t("lists.meta.visibilityPublic", {}, "Pública") },
        { id: "visibility-private", value: "private", label: t("lists.meta.visibilityPrivate", {}, "Privada") },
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
        label: t("buttons.cancel", {}, "Cancelar"),
        onClick: onCancel,
      }}
    >
      <EntityEditorForm fields={fields} />
    </EntityEditorModal>
  );
}
