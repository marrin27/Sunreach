import { useCallback, useEffect } from "react";

import useModalState from "./useModalState";

/**
 * Centraliza el estado del compositor (global/in-line): apertura, preset y
 * sincronización con intents externos.
 *
 * Contrato esperado de `onPublish`:
 * - Debe resolver con la entidad creada (`post` u `opinion`) o `null`.
 * - `publishComposer` devuelve ese valor para que la UI confirme publicación.
 */
export function useComposerState({
  shouldOpen = false,
  presetPost = null,
  onIntentHandled,
  onClosed,
  onPublish,
} = {}) {
  const {
    isOpen,
    preset,
    openModal,
    closeModal,
  } = useModalState();

  const openComposer = useCallback(() => {
    openModal();
  }, [openModal]);

  const openComposerWithPreset = useCallback(
    (post) => {
      openModal(post ?? null);
    },
    [openModal]
  );

  const closeComposer = useCallback(
    (options = {}) => {
      closeModal();
      onClosed?.(options);
    },
    [closeModal, onClosed]
  );

  const publishComposer = useCallback(
    async (payload) => onPublish?.(payload),
    [onPublish]
  );

  useEffect(() => {
    if (!shouldOpen) {
      return;
    }

    openModal(presetPost ?? null);
    onIntentHandled?.();
  }, [onIntentHandled, openModal, presetPost, shouldOpen]);

  return {
    isOpen,
    presetPost: preset,
    openComposer,
    openComposerWithPreset,
    closeComposer,
    publishComposer,
  };
}

export default useComposerState;
