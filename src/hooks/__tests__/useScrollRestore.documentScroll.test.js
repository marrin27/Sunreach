import { renderHook } from "@testing-library/react";
import { useScrollRestore } from "../useScrollRestore";
import resolveLayoutScrollElement from "../resolveLayoutScrollElement";

const makeScrollable = (element, initialScrollTop = 0) => {
  Object.defineProperty(element, "scrollTop", {
    configurable: true,
    writable: true,
    value: initialScrollTop,
  });
};

describe("useScrollRestore with a resolved scroll element", () => {
  const documentScroller = document.scrollingElement ?? document.documentElement;

  const buildContainer = (overflowY) => {
    const container = document.createElement("div");
    container.style.overflowY = overflowY;
    document.body.appendChild(container);
    makeScrollable(container);
    return container;
  };

  beforeEach(() => {
    makeScrollable(documentScroller);
  });

  afterEach(() => {
    delete documentScroller.scrollTop;
    document.body.innerHTML = "";
  });

  it("restores the offset on the document when the container does not scroll", () => {
    const container = buildContainer("visible");
    const scrollContainerRef = { current: container };

    renderHook(() =>
      useScrollRestore({
        scrollContainerRef,
        initialScrollTop: 300,
        resolveScrollElement: resolveLayoutScrollElement,
      })
    );

    expect(documentScroller.scrollTop).toBe(300);
    expect(container.scrollTop).toBe(0);
  });

  it("restores the offset on the container when it scrolls by itself", () => {
    const container = buildContainer("auto");
    const scrollContainerRef = { current: container };

    renderHook(() =>
      useScrollRestore({
        scrollContainerRef,
        initialScrollTop: 300,
        resolveScrollElement: resolveLayoutScrollElement,
      })
    );

    expect(container.scrollTop).toBe(300);
    expect(documentScroller.scrollTop).toBe(0);
  });

  it("reads the document offset when remembering state", () => {
    const container = buildContainer("visible");
    const scrollContainerRef = { current: container };
    const { result } = renderHook(() =>
      useScrollRestore({
        scrollContainerRef,
        initialScrollTop: 0,
        resolveScrollElement: resolveLayoutScrollElement,
      })
    );

    documentScroller.scrollTop = 520;

    expect(result.current.rememberState().scrollTop).toBe(520);
  });
});
