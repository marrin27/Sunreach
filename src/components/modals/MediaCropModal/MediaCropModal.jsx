import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import IconButton from "../../uiUtils/IconButton";
import ConfirmationDialog from "../../uiUtils/ConfirmationDialog";
import styles from "./MediaCropModal.module.css";
import { useI18n } from "../../../contexts/I18nContext";
import {
  buildCropConfirmation,
  computeBaseContainSize,
  computeFramePx,
  clampPan,
  computeMinZoom,
} from "./mediaCropGeometry";

/**
 * Real cropper with a fixed crop frame and draggable image.
 *
 * The image is panned underneath the frame, zoomed as needed, and constrained
 * to always cover the crop area. Confirming returns crop pixels for the
 * original image dimensions.
 */

export default function MediaCropModal({
  isOpen,
  previewUrl,
  name,
  aspectOptions = [],
  autoOption = null,
  initialCrop = null,
  selectionShape = "rect",
  title,
  onConfirm,
  onClose,
}) {
  const { t } = useI18n();
  const resolvedTitle = title ?? t("composer.selectCropLabel", {}, "Seleccionar recorte");
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false);

  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef(null);

  const resolvedAutoOption = useMemo(
    () => autoOption ?? aspectOptions[0] ?? null,
    [aspectOptions, autoOption]
  );

  // Crop state stays local because callers only need the final crop payload.
  const [state, setState] = useState(null);
  // state = {
  //   aspectId, aspectRatio,
  //   stageW, stageH,
  //   frame: {x,y,w,h}, // px
  //   img: { naturalW, naturalH, baseW, baseH }, // base=contain a zoom=1
  //   zoom, minZoom,
  //   pan: {x,y} // px
  // }

  // Initialize after open and after image load, when both DOM size and natural
  // image dimensions can be measured.
  const init = useCallback(() => {
    const stageEl = stageRef.current;
    const imgEl = imgRef.current;
    if (!stageEl || !imgEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    const stageW = stageRect.width || 1;
    const stageH = stageRect.height || 1;

    const naturalW = imgEl.naturalWidth || 1;
    const naturalH = imgEl.naturalHeight || 1;

    const ratio = resolvedAutoOption?.ratio ?? null;
    const frame = computeFramePx(stageW, stageH, ratio);

    const { baseW, baseH } = computeBaseContainSize(stageW, stageH, naturalW, naturalH);

    const minZoom = computeMinZoom({
      frameW: frame.w,
      frameH: frame.h,
      baseW,
      baseH,
    });

    // Start centered, then clamp because small images may require minZoom > 1.
    const zoom = minZoom;
    const pan = clampPan({
      pan: { x: 0, y: 0 },
      frame,
      stageW,
      stageH,
      baseW,
      baseH,
      zoom,
    });

    setState({
      aspectId: resolvedAutoOption?.id ?? "original",
      aspectRatio: ratio,
      stageW,
      stageH,
      frame,
      img: { naturalW, naturalH, baseW, baseH },
      zoom,
      minZoom,
      pan,
    });
  }, [resolvedAutoOption]);

  useEffect(() => {
    if (!isOpen) return;
    setIsCloseConfirmOpen(false);

    // Wait one frame so the modal DOM has painted before measuring the stage.
    const raf = requestAnimationFrame(() => {
      // Cached images may already expose naturalWidth by this point.
      init();
    });
    return () => cancelAnimationFrame(raf);
  }, [isOpen, init]);

  const handleImageLoad = useCallback(() => {
    if (!isOpen) return;
    init();
  }, [init, isOpen]);

  const handleSelectCropRatio = useCallback(
    (ratioOption) => {
      if (!ratioOption) return;

      setState((prev) => {
        if (!prev) return prev;

        const frame = computeFramePx(prev.stageW, prev.stageH, ratioOption.ratio);
        const minZoom = computeMinZoom({
          frameW: frame.w,
          frameH: frame.h,
          baseW: prev.img.baseW,
          baseH: prev.img.baseH,
        });

        const zoom = Math.max(prev.zoom, minZoom);
        const pan = clampPan({
          pan: prev.pan,
          frame,
          stageW: prev.stageW,
          stageH: prev.stageH,
          baseW: prev.img.baseW,
          baseH: prev.img.baseH,
          zoom,
        });

        return {
          ...prev,
          aspectId: ratioOption.id,
          aspectRatio: ratioOption.ratio,
          frame,
          minZoom,
          zoom,
          pan,
        };
      });
    },
    []
  );

  const handleResetCrop = useCallback(() => {
    // Reset returns to the automatic/original ratio and recenters the image.
    init();
  }, [init]);

  // Pointer drag pans the image underneath the fixed crop frame.
  const onStagePointerDown = useCallback(
    (e) => {
      if (!state) return;
      e.preventDefault();
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        originPanX: state.pan.x,
        originPanY: state.pan.y,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [state]
  );

  const onStagePointerMove = useCallback(
    (e) => {
      const d = dragRef.current;
      if (!d || !state) return;

      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;

      const nextPan = clampPan({
        pan: { x: d.originPanX + dx, y: d.originPanY + dy },
        frame: state.frame,
        stageW: state.stageW,
        stageH: state.stageH,
        baseW: state.img.baseW,
        baseH: state.img.baseH,
        zoom: state.zoom,
      });

      setState((prev) => (prev ? { ...prev, pan: nextPan } : prev));
    },
    [state]
  );

  const onStagePointerUp = useCallback((e) => {
    dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }, []);

  const setZoom = useCallback((zoomValue) => {
    setState((prev) => {
      if (!prev) return prev;

      const zoom = Math.max(zoomValue, prev.minZoom);
      const pan = clampPan({
        pan: prev.pan,
        frame: prev.frame,
        stageW: prev.stageW,
        stageH: prev.stageH,
        baseW: prev.img.baseW,
        baseH: prev.img.baseH,
        zoom,
      });

      return { ...prev, zoom, pan };
    });
  }, []);

  const handleRequestClose = useCallback(() => {
    setIsCloseConfirmOpen(true);
  }, []);

  const handleConfirmClose = useCallback(() => {
    setIsCloseConfirmOpen(false);
    onClose?.();
  }, [onClose]);

  const handleCancelClose = useCallback(() => {
    setIsCloseConfirmOpen(false);
  }, []);

  const handleConfirmCrop = useCallback(() => {
    if (!state) return;

    onConfirm?.(buildCropConfirmation(state));

    onClose?.();
  }, [state, onConfirm, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div className={styles.modalOverlay} role="presentation" onClick={handleRequestClose}>
        <div
          className={styles.cropModal}
          role="dialog"
          aria-modal="true"
          aria-label={resolvedTitle}
          onClick={(event) => event.stopPropagation()}
        >
          <header className={styles.cropModalHeader}>
            <span className={styles.modalTitle}>{resolvedTitle}</span>
            <IconButton
              className={styles.modalClose}
              icon="fa-solid fa-xmark"
              label={t("buttons.close", {}, "Cerrar")}
              onClick={handleRequestClose}
            />
          </header>

          <div className={styles.cropModalBody}>
            <div
              className={styles.cropStage}
              ref={stageRef}
              onPointerDown={onStagePointerDown}
              onPointerMove={onStagePointerMove}
              onPointerUp={onStagePointerUp}
            >
              <img
                ref={imgRef}
                src={previewUrl}
                alt={name}
                className={styles.cropImage}
                onLoad={handleImageLoad}
                draggable={false}
                style={
                  state
                    ? {
                        width: `${state.img.baseW}px`,
                        height: `${state.img.baseH}px`,
                        transform: `translate(-50%, -50%) translate(${state.pan.x}px, ${state.pan.y}px) scale(${state.zoom})`,
                      }
                    : undefined
                }
              />

              {state ? (
                <div
                  className={`${styles.cropSelection} ${
                    selectionShape === "circle" ? styles.cropSelectionCircle : ""
                  }`.trim()}
                  style={{
                    left: `${state.frame.x}px`,
                    top: `${state.frame.y}px`,
                    width: `${state.frame.w}px`,
                    height: `${state.frame.h}px`,
                    pointerEvents: "none",
                  }}
                />
              ) : null}
            </div>

            <div className={styles.cropControls}>
              <div className={styles.cropRatioControls}>
                {aspectOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`${styles.cropControlButton} ${
                      state?.aspectId === option.id ? styles.cropControlButtonActive : ""
                    }`.trim()}
                    onClick={() => handleSelectCropRatio(option)}
                    title={option.label}
                    aria-label={option.label}
                  >
                    <span className={styles.cropRatioIcon} data-ratio={option.id}></span>
                  </button>
                ))}

                <button
                  type="button"
                  className={styles.cropControlButton}
                  onClick={handleResetCrop}
                  title={t("media.resetCropLabel", {}, "Restablecer recorte")}
                  aria-label={t("media.resetCropLabel", {}, "Restablecer recorte")}
                >
                  <i className="fa-solid fa-rotate-left" aria-hidden="true"></i>
                </button>
              </div>

              <div className={styles.cropZoomControl}>
                <i className="fa-solid fa-magnifying-glass-minus" aria-hidden="true"></i>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.01"
                  value={state?.zoom ?? 1}
                  onChange={(event) => setZoom(Number(event.target.value))}
                  aria-label={t("media.zoomLabel", {}, "Zoom de la imagen")}
                />
                <i className="fa-solid fa-magnifying-glass-plus" aria-hidden="true"></i>
              </div>

              <button
                type="button"
                className={styles.cropConfirmButton}
                onClick={handleConfirmCrop}
              >
                {t("buttons.confirm", {}, "Confirmar")}
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={isCloseConfirmOpen}
        title={t("media.discardChangesLabel", {}, "Descartar ajustes")}
        description={t("modals.loseChangesConfirm", {}, "Si cierras ahora, se perderán los cambios del recorte. ¿Quieres continuar?")}
        confirmLabel={t("buttons.close", {}, "Cerrar")}
        cancelLabel={t("buttons.cancel", {}, "Cancelar")}
        closeLabel={t("buttons.close", {}, "Cerrar")}
        onCancel={handleCancelClose}
        onConfirm={handleConfirmClose}
        onClose={handleCancelClose}
      />
    </>
  );
}
