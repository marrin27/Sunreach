import { useEffect, useRef, useState } from "react";
import EntityEditorModal from "../EntityEditorModal";
import { MediaCropModal } from "../MediaCropModal";
import ConfirmationDialog from "../ConfirmationDialog";
import modalStyles from "../../shared/styles/ModalEditor.module.css";
import styles from "./ForumEditorModal.module.css";

const FORUM_BANNER_ASPECTS = [{ id: "banner", label: "Banner" }];
const MAX_FORUM_RULES = 10;

const buildCropImageStyle = (crop) => {
  if (!crop?.rect) {
    return undefined;
  }

  const centerX = (crop.rect.x + crop.rect.width / 2) * 100;
  const centerY = (crop.rect.y + crop.rect.height / 2) * 100;
  const style = {
    objectPosition: `${centerX}% ${centerY}%`,
  };

  if (crop.zoom && crop.zoom !== 1) {
    style.transform = `scale(${crop.zoom})`;
  }

  return style;
};

const DEFAULT_FORUM_DRAFT = {
  title: "",
  description: "",
  rules: [],
  bannerUrl: null,
  bannerPreview: null,
  bannerCrop: null,
};

const normalizeDraft = (source) => ({
  ...DEFAULT_FORUM_DRAFT,
  ...source,
  rules: Array.isArray(source?.rules) ? source.rules : [],
});

export default function ForumEditorModal({ isOpen, initialData, onRequestClose, onSave }) {
  const bannerFileInputRef = useRef(null);
  const [draft, setDraft] = useState(normalizeDraft(initialData));
  const [cropState, setCropState] = useState(null);
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false);

  const currentBannerPreview = draft.bannerPreview ?? draft.bannerUrl ?? null;
  const canAddMoreRules = (draft.rules ?? []).length < MAX_FORUM_RULES;

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setDraft(normalizeDraft(initialData));
    setIsCloseConfirmOpen(false);
  }, [initialData, isOpen]);

  const handleRequestBannerFile = () => bannerFileInputRef.current?.click();

  const handleBannerFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setCropState({
      previewUrl,
      name: file.name,
      aspectOptions: FORUM_BANNER_ASPECTS,
      autoOption: "banner",
      initialCrop: draft.bannerCrop ?? null,
    });
  };

  const handleConfirmBannerCrop = (cropResult) => {
    setDraft((current) => ({
      ...current,
      bannerPreview: cropResult?.previewUrl ?? current.bannerPreview,
      bannerCrop: cropResult,
    }));
    setCropState(null);
  };

  const handleAddRule = () => {
    if (!canAddMoreRules) {
      return;
    }

    setDraft((current) => ({
      ...current,
      rules: [...(current.rules ?? []), ""],
    }));
  };

  const handleRuleChange = (index, value) => {
    setDraft((current) => {
      const nextRules = [...(current.rules ?? [])];
      nextRules[index] = value;
      return { ...current, rules: nextRules };
    });
  };

  const handleRemoveRule = (index) => {
    setDraft((current) => ({
      ...current,
      rules: (current.rules ?? []).filter((_, ruleIndex) => ruleIndex !== index),
    }));
  };

  const handleSave = () => {
    onSave?.({
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
      rules: (draft.rules ?? []).map((rule) => rule.trim()).filter(Boolean),
    });
  };

  return (
    <>
      <EntityEditorModal
        isOpen={isOpen}
        title="Crear foro"
        titleId="create-forum-title"
        onRequestClose={() => setIsCloseConfirmOpen(true)}
        onSave={handleSave}
        saveLabel="Crear foro"
      >
        <section className={styles.mediaEditor}>
          <div className={styles.mediaCoverContainer} data-has-image={currentBannerPreview ? "true" : "false"}>
            <div className={styles.modalCoverWrapper}>
              {currentBannerPreview ? (
                <img
                  src={currentBannerPreview}
                  alt="Previsualización del banner del foro"
                  className={styles.modalCoverImage}
                  style={buildCropImageStyle(draft.bannerCrop)}
                />
              ) : null}
              <button
                type="button"
                className={styles.coverActionButton}
                onClick={handleRequestBannerFile}
                aria-label="Cambiar banner del foro"
              >
                <span className={styles.coverCameraBadge} aria-hidden="true">
                  <i className="fa-solid fa-camera"></i>
                </span>
              </button>
            </div>
            <input
              ref={bannerFileInputRef}
              type="file"
              accept="image/*"
              className={styles.hiddenFileInput}
              onChange={handleBannerFileChange}
            />
          </div>
        </section>

        <label className={`${modalStyles.modalField} ${styles.afterMediaEditorField}`.trim()}>
          <span>Nombre</span>
          <input
            type="text"
            value={draft.title}
            maxLength={80}
            onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
          />
        </label>

        <label className={modalStyles.modalField}>
          <span>Descripción</span>
          <textarea
            value={draft.description}
            maxLength={280}
            onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
          />
        </label>

        <div className={modalStyles.modalField}>
          <div className={styles.fieldLabelRow}>
            <span>Normas</span>
            <button
              type="button"
              className={styles.addRuleButton}
              onClick={handleAddRule}
              disabled={!canAddMoreRules}
              aria-disabled={!canAddMoreRules || undefined}
            >
              <i className="fa-solid fa-plus" aria-hidden="true"></i> Añadir
            </button>
          </div>
          <ul className={styles.ruleEditorList}>
            {(draft.rules ?? []).length === 0 ? (
              <li className={styles.ruleEditorEmpty}>Añade la primera norma del foro.</li>
            ) : (
              draft.rules.map((rule, index) => (
                <li key={`forum-rule-${index}`} className={styles.ruleEditorItem}>
                  <input
                    type="text"
                    value={rule}
                    onChange={(event) => handleRuleChange(index, event.target.value)}
                    placeholder="Norma del foro"
                    className={styles.ruleEditorInput}
                  />
                  <div className={styles.ruleEditorActions}>
                    <button
                      type="button"
                      className={styles.removeRuleButton}
                      onClick={() => handleRemoveRule(index)}
                      aria-label="Eliminar norma"
                    >
                      <i className="fa-solid fa-trash" aria-hidden="true"></i>
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </EntityEditorModal>

      {cropState ? (
        <MediaCropModal
          isOpen={Boolean(cropState)}
          previewUrl={cropState.previewUrl}
          name={cropState.name}
          aspectOptions={cropState.aspectOptions}
          autoOption={cropState.autoOption}
          initialCrop={cropState.initialCrop}
          onConfirm={handleConfirmBannerCrop}
          onClose={() => setCropState(null)}
        />
      ) : null}

      <ConfirmationDialog
        isOpen={isCloseConfirmOpen}
        title="Descartar cambios"
        description="Si cierras ahora, se perderán los cambios del foro. ¿Quieres continuar?"
        confirmLabel="Cerrar"
        cancelLabel="Cancelar"
        onCancel={() => setIsCloseConfirmOpen(false)}
        onConfirm={() => {
          setIsCloseConfirmOpen(false);
          onRequestClose?.();
        }}
      />
    </>
  );
}
