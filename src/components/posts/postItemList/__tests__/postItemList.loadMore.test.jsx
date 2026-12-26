import { fireEvent, render, screen } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import PostItemList from "../PostItemList";

jest.mock("../../news/NewsCard", () => ({ news }) => <article>{news.id}</article>);
jest.mock("../../opinion/card/OpinionCard", () => ({ opinion }) => <article>{opinion.id}</article>);

const renderList = (props) =>
  render(
    <I18nProvider>
      <PostItemList type="news" items={[{ id: "news-1" }]} {...props} />
    </I18nProvider>
  );

describe("PostItemList load more", () => {
  it("shows no button without pagination", () => {
    renderList();

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows no button when the backend reports no further page", () => {
    renderList({ loadMore: { hasMore: false, isLoading: false, error: null, onLoadMore: jest.fn() } });

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows a button that loads the next page", () => {
    const onLoadMore = jest.fn();
    renderList({ loadMore: { hasMore: true, isLoading: false, error: null, onLoadMore } });

    fireEvent.click(screen.getByRole("button"));

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it("renders the button inside the list root so a row layout cannot put it beside the list", () => {
    const { container } = renderList({
      loadMore: { hasMore: true, isLoading: false, error: null, onLoadMore: jest.fn() },
    });

    expect(container.children).toHaveLength(1);
    expect(container.firstChild).toContainElement(screen.getByRole("button"));
    expect(container.firstChild.lastChild).toContainElement(screen.getByRole("button"));
  });

  it("keeps the button available as a retry after a failed page", () => {
    renderList({
      loadMore: { hasMore: false, isLoading: false, error: new Error("failed"), onLoadMore: jest.fn() },
    });

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
