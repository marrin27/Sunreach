import { useCallback, useRef, useState } from "react";

import { LIMITS } from "../../../../shared/constants/constants";
import {
  getMediaValidationMessage,
  validateMediaFile,
} from "../../../../shared/utils/mediaValidation";
import {
  CROP_RATIO_OPTIONS,
  findCropOptionByAspect,
} from "../NewsComposerModal.helpers";

function revokeComposerPreviewUrl(previewUrl) {
  if (typeof previewUrl === "string" && previewUrl.startsWith("blob:")) {
    URL.revokeObjectURL(previewUrl);
  }
}

export default function useNewsComposerMedia({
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

      updateComposerEntry((draft) => {
        const remainingSlots = Math.max(0, LIMITS.newsMediaMaxItems - draft.mediaItems.length);
        const filesToInclude = validFiles.slice(0, remainingSlots);

        return {
          ...draft,
          mediaItems: [
            ...draft.mediaItems,
            ...filesToInclude.map((result, index) => ({
              id: `${Date.now()}-modal-${index}`,
              name: result.file.name,
              type: result.file.type.startsWith("video") ? "video" : "image",
              previewUrl: URL.createObjectURL(result.file),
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
