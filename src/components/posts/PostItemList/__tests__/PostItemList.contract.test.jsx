import { render } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import FeedItemList from "../PostItemList";

const mockNewsCard = jest.fn(() => null);

jest.mock("../../news/NewsCard", () => (props) => mockNewsCard(props));
jest.mock("../../opinion/card/OpinionCard", () => (props) => mockNewsCard(props));

const renderWithI18n = (ui) => render(<I18nProvider>{ui}</I18nProvider>);

describe("PostItemList contract boundary", () => {
  beforeEach(() => {
    mockNewsCard.mockClear();
  });

  it("delivers postBehaviorContract as unique semantic surface", () => {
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

  it("keeps visual props and explicit internal actions", () => {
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
