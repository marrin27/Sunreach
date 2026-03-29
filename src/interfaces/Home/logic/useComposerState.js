import { useCallback, useEffect } from "react";

import useModalState from "../../../shared/hooks/useModalState";

/**
 * Centraliza el estado del compositor (global/in-line): apertura, preset y
 * sincronización con intents externos.
 *
 * Contrato esperado de `onPublish`:
 * - Debe resolver con la entidad creada (`news` u `opinion`) o `null`.
 * - `publishComposer` devuelve ese valor para que la UI confirme publicación.
 *
 * Scope: Exclusivo de Home. Reubicado desde shared/ por ser monocliente.
 */
export function useComposerState({
  shouldOpen = false,
  presetNews = null,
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
    (news) => {
      openModal(news ?? null);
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

    openModal(presetNews ?? null);
    onIntentHandled?.();
  }, [onIntentHandled, openModal, presetNews, shouldOpen]);

  return {
    isOpen,
    presetNews: preset,
    openComposer,
    openComposerWithPreset,
    closeComposer,
    publishComposer,
  };
}

export default useComposerState;
