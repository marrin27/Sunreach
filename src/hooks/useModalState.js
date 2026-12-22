import { useCallback, useState } from "react";

/**
 * Manages modal open/closed state with optional preset data.
 *
 * Provides methods to open, close, and toggle modal with support for
 * passing preset configurations or initial data.
 *
 * @param {Object} config - Configuration object
 * @param {boolean} [config.initialOpen=false] - Initial modal open state
 * @param {*} [config.initialPreset=null] - Initial preset/data value
 * @returns {Object} Modal state and control methods
 */
export function useModalState({
  initialOpen = false,
  initialPreset = null,
} = {}) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [preset, setPreset] = useState(initialPreset);

  const openModal = useCallback((presetValue = null) => {
    // Preset is set as a sibling update, never derived from an event object.
    setPreset(presetValue);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback((options = {}) => {
    const { clearPreset = true } = options;
    setIsOpen(false);
    if (clearPreset) {
      setPreset(null);
    }
  }, []);

  const toggleModal = useCallback((presetValue = null) => {
    setIsOpen((prev) => {
      const next = !prev;
      // Side effects live OUTSIDE the updater's return value; scheduled once.
      setPreset(next ? (presetValue ?? null) : null);
      return next;
    });
  }, []);

  return {
    isOpen,
    setIsOpen,
    preset,
    setPreset,
    openModal,
    closeModal,
    toggleModal,
  };
}

export default useModalState;