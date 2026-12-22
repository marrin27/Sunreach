import { buildListPreviewModel } from "../listPreviewModel";

describe("buildListPreviewModel", () => {
  it("prefers the list's stable preview over the currently loaded detail posts", () => {
    const preview = { id: "preview-post", text: "Stable preview" };
    const list = {
      preview,
      news: [{ id: "sorted-detail-post", text: "Current detail sort" }],
    };

    expect(buildListPreviewModel(list, (key) => key).previewNews).toBe(preview);
  });

  it("uses a loaded post when the list has no preview", () => {
    const news = { id: "loaded-post", text: "Loaded post" };

    expect(buildListPreviewModel({ news: [news] }, (key) => key).previewNews).toBe(news);
  });
});
