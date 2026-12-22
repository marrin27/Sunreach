import { capturePostOriginScroll, restorePostOriginScroll } from "../postScrollMemory";

describe("post origin scroll memory", () => {
  beforeEach(() => {
    sessionStorage.clear();
    document.body.innerHTML = "";
  });

  it("captures and restores the origin's scroll position once", () => {
    const source = document.createElement("div");
    source.setAttribute("data-post-navigation-scroll-container", "");
    source.scrollTop = 426;
    document.body.appendChild(source);

    expect(capturePostOriginScroll("/home?tab=latest")).toBe(true);

    const destination = document.createElement("div");
    expect(restorePostOriginScroll("/home?tab=latest", destination)).toBe(true);
    expect(destination.scrollTop).toBe(426);
    expect(restorePostOriginScroll("/home?tab=latest", destination)).toBe(false);
  });
});
