import { useCallback, useMemo, useRef, useState } from "react";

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
  const pendingValueRef = useRef(initialPending);
  const pendingRequestIdRef = useRef(0);
  const handlersRef = useRef({ onConfirm, onCancel });
  handlersRef.current = { onConfirm, onCancel };

  const isOpen = pendingValue != null;

  const updatePendingValue = useCallback((valueOrUpdater) => {
    const value =
      typeof valueOrUpdater === "function"
        ? valueOrUpdater(pendingValueRef.current)
        : valueOrUpdater;
    pendingRequestIdRef.current += 1;
    pendingValueRef.current = value;
    setPendingValue(value);
  }, []);

  const requestConfirm = updatePendingValue;

  const cancelConfirm = useCallback(() => {
    handlersRef.current.onCancel?.(pendingValueRef.current);
    pendingRequestIdRef.current += 1;
    pendingValueRef.current = null;
    setPendingValue(null);
  }, []);

  const confirmAction = useCallback(async () => {
    const value = pendingValueRef.current;
    const requestId = pendingRequestIdRef.current;
    if (value == null) return;

    await handlersRef.current.onConfirm?.(value);

    if (pendingRequestIdRef.current === requestId) {
      pendingRequestIdRef.current += 1;
      pendingValueRef.current = null;
      setPendingValue(null);
    }
  }, []);

  const dialogProps = useMemo(() => {
    if (typeof getDialogProps !== "function") {
      return {};
    }
    return getDialogProps(pendingValue);
  }, [getDialogProps, pendingValue]);

  return {
    pendingValue,
    setPendingValue: updatePendingValue,
    isOpen,
    requestConfirm,
    cancelConfirm,
    confirmAction,
    dialogProps,
  };
}

export default useConfirmAction;
