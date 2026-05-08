import { useCallback, useMemo, useState } from "react";

/**
 * Manages confirmation dialogs with pending value tracking.
 * 
 * Orchestrates request, confirm, and cancel actions for destructive or
 * important operations requiring user confirmation.
 * 
 * @param {Object} config - Configuration object
 * @param {*} [config.initialPending=null] - Initial pending value
 * @param {Function} [config.onConfirm] - Async handler called on confirmation
 * @param {Function} [config.onCancel] - Handler called on cancellation
 * @param {Function} [config.getDialogProps] - Function to compute dialog props from pending value
 * @returns {Object} Confirmation state and actions
 */
export function useConfirmAction({
  initialPending = null,
  onConfirm,
  onCancel,
  getDialogProps,
} = {}) {
  const [pendingValue, setPendingValue] = useState(initialPending);

  const isOpen = pendingValue != null;

  const requestConfirm = useCallback((value) => {
    setPendingValue(value);
  }, []);

  const cancelConfirm = useCallback(() => {
    onCancel?.(pendingValue);
    setPendingValue(null);
  }, [onCancel, pendingValue]);

  const confirmAction = useCallback(async () => {
    if (pendingValue == null) {
      return;
    }

    await onConfirm?.(pendingValue);
    setPendingValue(null);
  }, [onConfirm, pendingValue]);

  const dialogProps = useMemo(() => {
    if (typeof getDialogProps !== "function") {
      return {};
    }
    return getDialogProps(pendingValue);
  }, [getDialogProps, pendingValue]);

  return {
    pendingValue,
    setPendingValue,
    isOpen,
    requestConfirm,
    cancelConfirm,
    confirmAction,
    dialogProps,
  };
}

export default useConfirmAction;
