import { act, renderHook, waitFor } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import { useForumDetailController } from "../useForumDetailController";

const wrapper = ({ children }) => <I18nProvider>{children}</I18nProvider>;

describe("useForumDetailController", () => {
  it("keeps news detail open in the news tab", async () => {
    const onCloseNewsDetail = jest.fn();

    const { result } = renderHook(
      () =>
        useForumDetailController({
          forum: { id: "forum-tech", members: [] },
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

  it("closes news detail when the user changes to another tab", () => {
    const onCloseNewsDetail = jest.fn();

    const { result } = renderHook(
      () =>
        useForumDetailController({
          forum: { id: "forum-tech", members: [] },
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
