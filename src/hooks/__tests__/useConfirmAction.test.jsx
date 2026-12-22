import { act, renderHook } from "@testing-library/react";
import useConfirmAction from "../useConfirmAction";

describe("useConfirmAction", () => {
  it("keeps a stable confirmation handler while calling the latest confirm callback", async () => {
    const firstConfirm = jest.fn();
    const latestConfirm = jest.fn();
    const { result, rerender } = renderHook(
      ({ onConfirm }) => useConfirmAction({ onConfirm }),
      { initialProps: { onConfirm: firstConfirm } }
    );
    const initialConfirmAction = result.current.confirmAction;

    rerender({ onConfirm: latestConfirm });

    expect(result.current.confirmAction).toBe(initialConfirmAction);

    act(() => result.current.requestConfirm("list-1"));
    await act(async () => {
      await result.current.confirmAction();
    });

    expect(firstConfirm).not.toHaveBeenCalled();
    expect(latestConfirm).toHaveBeenCalledWith("list-1");
    expect(result.current.pendingValue).toBeNull();
  });

  it("does not clear a newer request when an older confirmation finishes", async () => {
    let finishConfirm;
    const onConfirm = jest.fn(
      () =>
        new Promise((resolve) => {
          finishConfirm = resolve;
        })
    );
    const { result } = renderHook(() => useConfirmAction({ onConfirm }));

    act(() => result.current.requestConfirm("first"));
    let confirmation;
    act(() => {
      confirmation = result.current.confirmAction();
    });

    act(() => result.current.requestConfirm("second"));
    await act(async () => {
      finishConfirm();
      await confirmation;
    });

    expect(result.current.pendingValue).toBe("second");
    expect(result.current.isOpen).toBe(true);
  });

  it("preserves a repeated request for the same value while an older confirmation finishes", async () => {
    let finishConfirm;
    const onConfirm = jest.fn(
      () =>
        new Promise((resolve) => {
          finishConfirm = resolve;
        })
    );
    const { result } = renderHook(() => useConfirmAction({ onConfirm }));

    act(() => result.current.requestConfirm("same"));
    let confirmation;
    act(() => {
      confirmation = result.current.confirmAction();
    });

    act(() => result.current.requestConfirm("same"));
    await act(async () => {
      finishConfirm();
      await confirmation;
    });

    expect(result.current.pendingValue).toBe("same");
    expect(result.current.isOpen).toBe(true);
  });
});
