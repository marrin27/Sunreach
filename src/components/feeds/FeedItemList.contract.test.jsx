import { render } from "@testing-library/react";

import { I18nProvider } from "../../shared/contexts/I18nContext";
import { FeedItemList } from "./index";

const newsCardMock = jest.fn(() => null);

jest.mock("./news/NewsCard", () => (props) => newsCardMock(props));
jest.mock("./opinion/card/OpinionCard", () => (props) => newsCardMock(props));

const renderWithI18n = (ui) => render(<I18nProvider>{ui}</I18nProvider>);

describe("FeedItemList contract boundary", () => {
  beforeEach(() => {
    newsCardMock.mockClear();
    jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("prioriza feedBehaviorContract sobre props semanticas legacy", () => {
    const contract = { mode: "routed", entityType: "news", onOpenDetail: jest.fn() };
    const legacySelect = jest.fn();

    renderWithI18n(
      <FeedItemList
        type="news"
        items={[{ id: "news-1" }]}
        feedBehaviorContract={contract}
        onSelect={legacySelect}
        onOpenDiscussion={jest.fn()}
      />
    );

    expect(newsCardMock).toHaveBeenCalledWith(
      expect.objectContaining({
        feedBehaviorContract: contract,
      })
    );
    expect(newsCardMock.mock.calls[0][0]).not.toHaveProperty("onSelect");
    expect(newsCardMock.mock.calls[0][0]).not.toHaveProperty("onOpenDiscussion");
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("legacy semantic props"));
  });

  it("ignora props semanticas legacy aunque no haya contrato", () => {
    renderWithI18n(
      <FeedItemList
        type="news"
        items={[{ id: "news-1" }]}
        onSelect={jest.fn()}
        onOpenDiscussion={jest.fn()}
      />
    );

    expect(newsCardMock.mock.calls[0][0]).not.toHaveProperty("onSelect");
    expect(newsCardMock.mock.calls[0][0]).not.toHaveProperty("onOpenDiscussion");
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("legacy semantic props"));
  });

  it("mantiene props visuales y acciones internas explicitas", () => {
    const onEditNews = jest.fn();
    const onOpenProfile = jest.fn();

    renderWithI18n(
      <FeedItemList
        type="news"
        items={[{ id: "news-1" }]}
        feedBehaviorContract={{ mode: "routed", entityType: "news" }}
        onEditNews={onEditNews}
        onOpenProfile={onOpenProfile}
        canModerateForumContent
      />
    );

    expect(newsCardMock).toHaveBeenCalledWith(
      expect.objectContaining({
        onEditNews,
        onOpenProfile,
        canModerateForumContent: true,
      })
    );
  });
});
