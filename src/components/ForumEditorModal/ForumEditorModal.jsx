import { useEffect, useRef, useState } from "react";
import EntityEditorModal from "../EntityEditorModal";
import { MediaCropModal } from "../MediaCropModal";
import styles from "./ForumEditorModal.module.css";

const FORUM_BANNER_ASPECTS = [{ id: "banner", label: "Banner" }];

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
  rules: "",
  bannerUrl: null,
  bannerPreview: null,
  bannerCrop: null,
};

export default function ForumEditorModal({ isOpen, initialData, onRequestClose, onSave }) {
  const bannerFileInputRef = useRef(null);
  const [draft, setDraft] = useState(initialData ?? DEFAULT_FORUM_DRAFT);
  const [cropState, setCropState] = useState(null);

  const currentBannerPreview = draft.bannerPreview ?? draft.bannerUrl ?? null;

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setDraft(initialData ?? DEFAULT_FORUM_DRAFT);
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

  const handleSave = () => {
    onSave?.({
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
      rules: draft.rules.trim(),
    });
  };

  return (
    <>
      <EntityEditorModal
        isOpen={isOpen}
        title="Crear foro"
        titleId="create-forum-title"
        onRequestClose={onRequestClose}
        onSave={handleSave}
        saveLabel="Crear foro"
      >
        <section className={styles.mediaEditor}>
          <div className={styles.mediaCoverContainer} data-has-image={currentBannerPreview ? "true" : "false"}>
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
            <input
              ref={bannerFileInputRef}
              type="file"
              accept="image/*"
              className={styles.hiddenFileInput}
              onChange={handleBannerFileChange}
            />
          </div>
        </section>

        <label className={styles.modalField}>
          <span>Nombre</span>
          <input
            type="text"
            value={draft.title}
            maxLength={80}
            onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
          />
        </label>

        <label className={styles.modalField}>
          <span>Descripción</span>
          <textarea
            value={draft.description}
            maxLength={280}
            onChange={(event) =>
              setDraft((current) => ({ ...current, description: event.target.value }))
            }
          />
        </label>

        <label className={styles.modalField}>
          <span>Normas</span>
          <textarea
            value={draft.rules}
            maxLength={800}
            onChange={(event) => setDraft((current) => ({ ...current, rules: event.target.value }))}
          />
        </label>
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
    </>
  );
}
