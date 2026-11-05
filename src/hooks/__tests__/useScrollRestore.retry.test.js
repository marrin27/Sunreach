import { act, renderHook } from "@testing-library/react";
import { useScrollRestore } from "../useScrollRestore";

/**
 * Builds a scroller whose offset is clamped like a browser does when the
 * content is shorter than the requested position.
 */
function buildClampedScroller(getMaxScroll) {
  const element = document.createElement("div");
  let scrollTop = 0;
  Object.defineProperty(element, "scrollTop", {
    configurable: true,
    get: () => scrollTop,
    set: (value) => {
      scrollTop = Math.min(Math.max(value, 0), getMaxScroll());
    },
  });
  document.body.appendChild(element);
  return element;
}

describe("useScrollRestore retry", () => {
  let maxScroll;

  beforeEach(() => {
    jest.useFakeTimers();
    maxScroll = 100;
  });

  afterEach(() => {
    jest.useRealTimers();
    document.body.innerHTML = "";
  });

  const mountHook = (element) => {
    const scrollContainerRef = { current: element };
    return renderHook(() => useScrollRestore({ scrollContainerRef, initialScrollTop: 300 }));
  };

  it("keeps trying until the content is tall enough to reach the target", () => {
    const element = buildClampedScroller(() => maxScroll);
    mountHook(element);
    expect(element.scrollTop).toBe(100);

    maxScroll = 500;
    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(element.scrollTop).toBe(300);
  });

  it("stops retrying once the user takes over the scroll", () => {
    const element = buildClampedScroller(() => maxScroll);
    mountHook(element);

    act(() => {
      window.dispatchEvent(new Event("wheel"));
    });
    maxScroll = 500;
    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(element.scrollTop).toBe(100);
  });

  it("gives up after the retry window", () => {
    const element = buildClampedScroller(() => maxScroll);
    mountHook(element);

    act(() => {
      jest.advanceTimersByTime(2000);
    });
    maxScroll = 500;
    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(element.scrollTop).toBe(100);
  });

  it("remembers the target instead of the clamped offset while restoring", () => {
    const element = buildClampedScroller(() => maxScroll);
    const { result } = mountHook(element);

    expect(result.current.rememberState().scrollTop).toBe(300);
  });
});
