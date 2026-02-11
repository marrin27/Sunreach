import { useCallback, useMemo, useState } from "react";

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
