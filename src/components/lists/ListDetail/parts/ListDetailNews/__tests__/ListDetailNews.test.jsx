import { render, screen } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import ListDetailNews from "../ListDetailNews";

jest.mock("@/components/posts", () => ({
  POST_ITEM_TYPE: { news: "news" },
  PostItemList: () => <div data-testid="post-item-list" />,
}));

describe("ListDetailNews", () => {
  it("keeps the sort selector available while posts are loading", () => {
    render(
      <I18nProvider>
        <ListDetailNews
          listName="Reading list"
          hasNews={false}
          isLoading
          hasLoadError={false}
          listId="list-1"
          news={[]}
          sortMode="added-desc"
          canReorder={false}
          onMovePost={jest.fn()}
          onSortChange={jest.fn()}
        />
      </I18nProvider>
    );

    expect(screen.getByRole("combobox", { name: "Sort posts" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Loading posts...");
  });
});
