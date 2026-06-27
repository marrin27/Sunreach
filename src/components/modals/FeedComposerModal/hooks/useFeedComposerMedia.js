import { useCallback, useRef, useState } from "react";

import {
  CROP_RATIO_OPTIONS,
  findCropOptionByAspect,
  FEED_COMPOSER_LIMITS,
} from "../config/feedComposerConfig";
import {
  getMediaValidationMessage,
  validateMediaFile,
} from "../../../../utils/mediaValidation";
import { uploadMediaFile } from "../../../../features/media/repositories";

/**
 * Releases browser object URLs created for local composer previews.
 *
 * @param {string|null} previewUrl Preview URL stored on a composer media item.
 * @returns {void}
 */
function revokeComposerPreviewUrl(previewUrl) {
  if (typeof previewUrl === "string" && previewUrl.startsWith("blob:")) {
    URL.revokeObjectURL(previewUrl);
  }
}

/**
 * Owns media selection, validation, local previews, and crop state for the news
 * composer.
 *
 * File validation is intentionally done before draft mutation so invalid media
 * never enters composer state. Crop updates can target the root entry or a page
 * entry through the provided updater callbacks.
 *
 * @param {object} params
 * @param {Function} params.showFeedback Feedback dispatcher for validation
 * errors.
 * @param {Function} params.updateComposerEntry Updates the active composer
 * entry.
 * @param {Function} params.updateComposerEntryByIndex Updates a specific page
 * entry or the root entry.
 * @returns {object} Crop state, file input ref, and media action handlers.
 */
export default function useFeedComposerMedia({
  showFeedback,
  updateComposerEntry,
  updateComposerEntryByIndex,
}) {
  const [cropModalState, setCropModalState] = useState(null);
  const fileInputRef = useRef(null);

  const handleAddMediaClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFilesSelected = useCallback(
    async (event) => {
      const files = Array.from(event.target.files || []);
      if (!files.length) return;

      const acceptedFiles = files.filter(
        (file) => file.type.startsWith("image/") || file.type.startsWith("video/")
      );

      if (!acceptedFiles.length) {
        event.target.value = "";
        return;
      }

      const validationResults = await Promise.all(
        acceptedFiles.map(async (file) => {
          try {
            const result = await validateMediaFile(file);
            return { file, ...result };
          } catch (error) {
            console.error("No se pudo validar el archivo multimedia", error);
            return { file, isValid: false, reason: "format" };
          }
        })
      );

      const validFiles = validationResults.filter((result) => result.isValid);
      const invalidFiles = validationResults.filter((result) => !result.isValid);

      if (invalidFiles.length) {
        invalidFiles.forEach((result) => {
          showFeedback?.({
            message: getMediaValidationMessage(result.file, result.reason),
          });
        });
      }

      const uploadResults = await Promise.all(
        validFiles.map(async (result) => {
          try {
            const media = await uploadMediaFile(result.file);
            return { ...result, media };
          } catch (error) {
            console.error("No se pudo subir el archivo multimedia", error);
            showFeedback?.({
              message: getMediaValidationMessage(result.file, "format"),
            });
            return null;
          }
        })
      );
      const uploadedFiles = uploadResults.filter(Boolean);

      updateComposerEntry((draft) => {
        const remainingSlots = Math.max(0, FEED_COMPOSER_LIMITS.mediaMaxItems - draft.mediaItems.length);
        const filesToInclude = uploadedFiles.slice(0, remainingSlots);

        return {
          ...draft,
          mediaItems: [
            ...draft.mediaItems,
            ...filesToInclude.map((result, index) => ({
              id: result.media?.id ?? `${Date.now()}-modal-${index}`,
              mediaId: result.media?.id ?? null,
              name: result.file.name,
              type: result.file.type.startsWith("video") ? "video" : "image",
              url: result.media?.url ?? null,
              previewUrl: result.media?.url ?? URL.createObjectURL(result.file),
              metadata: result.media ?? null,
              aspectRatio: result.aspectRatio ?? null,
              objectFit: result.objectFit ?? null,
            })),
          ],
          attachmentError: false,
        };
      });

      event.target.value = "";
    },
    [showFeedback, updateComposerEntry]
  );

  const handleOpenCropModal = useCallback((pageIndex, item) => {
    if (!item || item.type !== "image") {
      return;
    }

    const autoOption = findCropOptionByAspect(item.aspectRatio);

    setCropModalState({
      pageIndex,
      itemId: item.id,
      previewUrl: item.previewUrl,
      name: item.name,
      aspectOptions: CROP_RATIO_OPTIONS,
      autoOption,
      initialCrop: item.crop ? { ...item.crop } : null,
    });
  }, []);

  const handleCloseCropModal = useCallback(() => {
    setCropModalState(null);
  }, []);

  const handleConfirmCrop = useCallback(
    (nextCrop) => {
      if (!cropModalState || !nextCrop) {
        return;
      }

      updateComposerEntryByIndex(cropModalState.pageIndex, (entry) => ({
        ...entry,
        mediaItems: entry.mediaItems.map((item) =>
          item.id === cropModalState.itemId
            ? {
                ...item,
                crop: {
                  ...nextCrop,
                },
              }
            : item
        ),
      }));
      handleCloseCropModal();
    },
    [cropModalState, handleCloseCropModal, updateComposerEntryByIndex]
  );

  const handleRemoveMediaItem = useCallback(
    (id) => {
      if (!id) {
        return;
      }

      updateComposerEntry((draft) => {
        const itemToRemove = draft.mediaItems.find((item) => item.id === id);
        revokeComposerPreviewUrl(itemToRemove?.previewUrl);

        return {
          ...draft,
          mediaItems: draft.mediaItems.filter((item) => item.id !== id),
        };
      });
    },
    [updateComposerEntry]
  );

  const resetMediaState = useCallback(() => {
    setCropModalState(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  return {
    cropModalState,
    fileInputRef,
    handleAddMediaClick,
    handleFilesSelected,
    handleOpenCropModal,
    handleCloseCropModal,
    handleConfirmCrop,
    handleRemoveMediaItem,
    resetMediaState,
  };
}
