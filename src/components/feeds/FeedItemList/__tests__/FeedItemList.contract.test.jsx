import { render } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import FeedItemList from "../FeedItemList";

const mockNewsCard = jest.fn(() => null);

jest.mock("../news/NewsCard", () => (props) => mockNewsCard(props));
jest.mock("../opinion/card/OpinionCard", () => (props) => mockNewsCard(props));

const renderWithI18n = (ui) => render(<I18nProvider>{ui}</I18nProvider>);

describe("FeedItemList contract boundary", () => {
  beforeEach(() => {
    mockNewsCard.mockClear();
  });

  it("entrega feedBehaviorContract como superficie semantica unica", () => {
    const contract = { mode: "routed", entityType: "news", onOpenDetail: jest.fn() };

    renderWithI18n(
      <FeedItemList
        type="news"
        items={[{ id: "news-1" }]}
        feedBehaviorContract={contract}
      />
    );

    expect(mockNewsCard).toHaveBeenCalledWith(
      expect.objectContaining({
        feedBehaviorContract: contract,
      })
    );
    expect(mockNewsCard.mock.calls[0][0]).not.toHaveProperty("onSelect");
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

    expect(mockNewsCard).toHaveBeenCalledWith(
      expect.objectContaining({
        onEditNews,
        onOpenProfile,
        canModerateForumContent: true,
      })
    );
  });
});
