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

  const openModal = useCallback((...args) => {
    if (args.length > 0) {
      const [nextPreset] = args;
      setPreset(nextPreset ?? null);
    }
    setIsOpen(true);
  }, []);

  const closeModal = useCallback((options = {}) => {
    const { clearPreset = true } = options;
    setIsOpen(false);
    if (clearPreset) {
      setPreset(null);
    }
  }, []);

  const toggleModal = useCallback((...args) => {
    const [nextPreset] = args;
    setIsOpen((current) => {
      const nextOpen = !current;
      if (nextOpen && args.length > 0) {
        setPreset(nextPreset ?? null);
      }
      if (!nextOpen) {
        setPreset(null);
      }
      return nextOpen;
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
