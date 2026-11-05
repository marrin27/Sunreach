import resolveLayoutScrollElement from "../resolveLayoutScrollElement";

describe("resolveLayoutScrollElement", () => {
  const documentScroller = document.scrollingElement ?? document.documentElement;

  const buildContainer = (overflowY) => {
    const container = document.createElement("div");
    container.style.overflowY = overflowY;
    document.body.appendChild(container);
    return container;
  };

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("returns the container when it scrolls by itself", () => {
    const container = buildContainer("auto");

    expect(resolveLayoutScrollElement(container)).toBe(container);
  });

  it("returns the document scroller when the container does not scroll", () => {
    const container = buildContainer("visible");

    expect(resolveLayoutScrollElement(container)).toBe(documentScroller);
  });

  it("returns non-element values untouched", () => {
    const plainRef = { scrollTop: 10 };

    expect(resolveLayoutScrollElement(plainRef)).toBe(plainRef);
    expect(resolveLayoutScrollElement(null)).toBeNull();
  });
});
