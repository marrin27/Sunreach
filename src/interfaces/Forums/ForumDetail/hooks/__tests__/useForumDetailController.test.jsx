import { act, renderHook, waitFor } from "@testing-library/react";

import { I18nProvider } from "../../../../../contexts/I18nContext";
import { useForumDetailController } from "../useForumDetailController";

const wrapper = ({ children }) => <I18nProvider>{children}</I18nProvider>;

describe("useForumDetailController", () => {
  it("mantiene detalle de news abierto en el tab news", async () => {
    const onCloseNewsDetail = jest.fn();

    const { result } = renderHook(
      () =>
        useForumDetailController({
          forum: { id: "foro-tech", members: [] },
          initialActiveTab: "opinions",
          newsItems: [{ id: "forum-news-1", news: [] }],
          selectedNewsId: "forum-news-1",
          onCloseNewsDetail,
        }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.activeTab).toBe("news");
    });
    expect(onCloseNewsDetail).not.toHaveBeenCalled();
  });

  it("cierra detalle de news cuando el usuario cambia a otro tab", () => {
    const onCloseNewsDetail = jest.fn();

    const { result } = renderHook(
      () =>
        useForumDetailController({
          forum: { id: "foro-tech", members: [] },
          initialActiveTab: "news",
          newsItems: [{ id: "forum-news-1", news: [] }],
          selectedNewsId: "forum-news-1",
          onCloseNewsDetail,
        }),
      { wrapper }
    );

    act(() => {
      result.current.handleTabChange("opinions");
    });

    expect(onCloseNewsDetail).toHaveBeenCalledTimes(1);
  });
});
