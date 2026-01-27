import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import IconButton from "../IconButton";
import ConfirmationDialog from "../ConfirmationDialog";
import styles from "./MediaCropModal.module.css";

const buildDefaultCropState = ({ autoOption }) => ({
  aspectId: autoOption?.id ?? "original",
  aspectRatio: autoOption?.ratio ?? null,
  zoom: 1,
  rect: {
    x: 0,
    y: 0,
    width: 1,
    height: 1,
  },
});

const clampValue = (value, minValue, maxValue) =>
  Math.min(Math.max(value, minValue), maxValue);

export default function MediaCropModal({
  isOpen,
  previewUrl,
  name,
  aspectOptions = [],
  autoOption = null,
  initialCrop = null,
  selectionShape = "rect",
  title = "Seleccionar recorte",
  onConfirm,
  onClose,
}) {
  const [cropEditorState, setCropEditorState] = useState(null);
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false);
  const cropContainerRef = useRef(null);
  const cropDragStateRef = useRef(null);

  const resolvedAutoOption = useMemo(
    () => autoOption ?? aspectOptions[0] ?? null,
    [aspectOptions, autoOption]
  );

  const scaleRect = useCallback((rect, scale) => {
    if (!rect) {
      return rect;
    }

    const nextWidth = Math.min(1, rect.width * scale);
    const nextHeight = Math.min(1, rect.height * scale);
    const centerX = rect.x + rect.width / 2;
    const centerY = rect.y + rect.height / 2;
    const nextX = clampValue(centerX - nextWidth / 2, 0, 1 - nextWidth);
    const nextY = clampValue(centerY - nextHeight / 2, 0, 1 - nextHeight);

    return {
      ...rect,
      x: nextX,
      y: nextY,
      width: nextWidth,
      height: nextHeight,
    };
  }, []);

  const computeCenteredCrop = useCallback((ratio) => {
    const rect = cropContainerRef.current?.getBoundingClientRect();
    if (!rect || !ratio) {
      return {
        x: 0,
        y: 0,
        width: 1,
        height: 1,
      };
    }

    const containerRatio = rect.width / rect.height;
    let width = 1;
    let height = 1;

    if (containerRatio > ratio) {
      width = ratio / containerRatio;
      height = 1;
    } else {
      width = 1;
      height = containerRatio / ratio;
    }

    return {
      x: (1 - width) / 2,
      y: (1 - height) / 2,
      width,
      height,
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const defaultCropState = buildDefaultCropState({ autoOption: resolvedAutoOption });
    setCropEditorState(initialCrop ? { ...initialCrop } : defaultCropState);
    setIsCloseConfirmOpen(false);
  }, [initialCrop, isOpen, resolvedAutoOption]);

  useEffect(() => {
    if (!isOpen || !cropEditorState?.aspectRatio) {
      return;
    }

    if (cropEditorState.rect.width !== 1 || cropEditorState.rect.height !== 1) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      setCropEditorState((previous) => {
        if (!previous?.aspectRatio) {
          return previous;
        }
        if (previous.rect.width !== 1 || previous.rect.height !== 1) {
          return previous;
        }

        const zoomScale = previous.zoom ? 1 / previous.zoom : 1;
        const centeredRect = computeCenteredCrop(previous.aspectRatio);
        return {
          ...previous,
          rect: scaleRect(centeredRect, zoomScale),
        };
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [computeCenteredCrop, cropEditorState, isOpen, scaleRect]);

  const handleSelectCropRatio = useCallback(
    (ratioOption) => {
      if (!ratioOption) {
        return;
      }

      setCropEditorState((previous) => {
        if (!previous) return previous;
        const zoomScale = previous.zoom ? 1 / previous.zoom : 1;
        const centeredRect = computeCenteredCrop(ratioOption.ratio);
        return {
          ...previous,
          aspectId: ratioOption.id,
          aspectRatio: ratioOption.ratio,
          rect: scaleRect(centeredRect, zoomScale),
        };
      });
    },
    [computeCenteredCrop, scaleRect]
  );

  const handleResetCrop = useCallback(() => {
    setCropEditorState(buildDefaultCropState({ autoOption: resolvedAutoOption }));
  }, [resolvedAutoOption]);

  const handleCropPointerDown = useCallback(
    (event) => {
      if (!cropEditorState) {
        return;
      }

      event.preventDefault();
      const rect = cropContainerRef.current?.getBoundingClientRect();
      if (!rect) {
        return;
      }

      cropDragStateRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        originX: cropEditorState.rect.x,
        originY: cropEditorState.rect.y,
        width: cropEditorState.rect.width,
        height: cropEditorState.rect.height,
        containerWidth: rect.width,
        containerHeight: rect.height,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [cropEditorState]
  );

  const handleCropPointerMove = useCallback((event) => {
    const dragState = cropDragStateRef.current;
    if (!dragState) {
      return;
    }

    const deltaX = (event.clientX - dragState.startX) / dragState.containerWidth;
    const deltaY = (event.clientY - dragState.startY) / dragState.containerHeight;
    const nextX = Math.min(
      Math.max(dragState.originX + deltaX, 0),
      1 - dragState.width
    );
    const nextY = Math.min(
      Math.max(dragState.originY + deltaY, 0),
      1 - dragState.height
    );

    setCropEditorState((previous) =>
      previous
        ? {
            ...previous,
            rect: {
              ...previous.rect,
              x: nextX,
              y: nextY,
            },
          }
        : previous
    );
  }, []);

  const handleCropPointerUp = useCallback((event) => {
    if (!cropDragStateRef.current) {
      return;
    }

    cropDragStateRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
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
    if (!cropEditorState) {
      return;
    }

    onConfirm?.({ ...cropEditorState });
    onClose?.();
  }, [cropEditorState, onConfirm, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div className={styles.modalOverlay} role="presentation" onClick={handleRequestClose}>
        <div
          className={styles.cropModal}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          <header className={styles.cropModalHeader}>
            <span className={styles.modalTitle}>{title}</span>
            <IconButton
              className={styles.modalClose}
              icon="fa-solid fa-xmark"
              label="Cerrar"
              onClick={handleRequestClose}
            />
          </header>
          <div className={styles.cropModalBody}>
            <div className={styles.cropStage} ref={cropContainerRef}>
              <img
                src={previewUrl}
                alt={name}
                className={styles.cropImage}
                style={
                  cropEditorState?.zoom
                    ? { transform: `scale(${cropEditorState.zoom})` }
                    : undefined
                }
                loading="lazy"
              />
              {cropEditorState ? (
                <div
                  className={`${styles.cropSelection} ${
                    selectionShape === "circle" ? styles.cropSelectionCircle : ""
                  }`.trim()}
                  style={{
                    left: `${cropEditorState.rect.x * 100}%`,
                    top: `${cropEditorState.rect.y * 100}%`,
                    width: `${cropEditorState.rect.width * 100}%`,
                    height: `${cropEditorState.rect.height * 100}%`,
                  }}
                  onPointerDown={handleCropPointerDown}
                  onPointerMove={handleCropPointerMove}
                  onPointerUp={handleCropPointerUp}
                ></div>
              ) : null}
            </div>
            <div className={styles.cropControls}>
              <div className={styles.cropRatioControls}>
                {aspectOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`${styles.cropControlButton} ${
                      cropEditorState?.aspectId === option.id
                        ? styles.cropControlButtonActive
                        : ""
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
                  title="Restablecer recorte"
                  aria-label="Restablecer recorte"
                >
                  <i className="fa-solid fa-rotate-left" aria-hidden="true"></i>
                </button>
              </div>
              <div className={styles.cropZoomControl}>
                <i className="fa-solid fa-magnifying-glass-minus" aria-hidden="true"></i>
                <input
                  type="range"
                  min="1"
                  max="2.5"
                  step="0.05"
                  value={cropEditorState?.zoom ?? 1}
                  onChange={(event) =>
                    setCropEditorState((previous) =>
                      previous
                        ? (() => {
                            const nextZoom = Number(event.target.value);
                            if (previous.zoom === nextZoom) {
                              return previous;
                            }
                            const zoomScale = previous.zoom
                              ? previous.zoom / nextZoom
                              : 1 / nextZoom;
                            return {
                              ...previous,
                              zoom: nextZoom,
                              rect: scaleRect(previous.rect, zoomScale),
                            };
                          })()
                        : previous
                    )
                  }
                  aria-label="Zoom de la imagen"
                />
                <i className="fa-solid fa-magnifying-glass-plus" aria-hidden="true"></i>
              </div>
              <button
                type="button"
                className={styles.cropConfirmButton}
                onClick={handleConfirmCrop}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      </div>
      <ConfirmationDialog
        isOpen={isCloseConfirmOpen}
        title="Descartar ajustes"
        description="Si cierras ahora, se perderán los cambios del recorte. ¿Quieres continuar?"
        confirmLabel="Cerrar"
        cancelLabel="Cancelar"
        closeLabel="Cerrar"
        onCancel={handleCancelClose}
        onConfirm={handleConfirmClose}
        onClose={handleCancelClose}
      />
    </>
  );
}
