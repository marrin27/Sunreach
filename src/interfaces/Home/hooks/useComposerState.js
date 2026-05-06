import { useCallback, useEffect } from "react";

import useModalState from "../../../hooks/useModalState";

/**
 * Centralizes Home composer modal state, presets, and external open intents.
 *
 * `onPublish` is expected to resolve with the created entity or `null`.
 * `publishComposer` returns that value so the modal can decide whether
 * publication succeeded.
 *
 * This hook is intentionally local to Home because no other feature consumes the
 * same composer intent contract.
 *
 * @param {object} [params]
 * @param {boolean} [params.shouldOpen=false] Whether an external intent should
 * open the composer.
 * @param {object|null} [params.presetNews=null] Optional edit preset.
 * @param {Function} params.onIntentHandled External intent handled callback.
 * @param {Function} params.onClosed Composer closed callback.
 * @param {Function} params.onPublish Publish callback.
 * @returns {object} Composer open state, preset state, and modal actions.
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
