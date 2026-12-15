import { createEvent, fireEvent, render, screen } from "@testing-library/react";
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

  it("auto-scrolls the list scroller while dragging near its bottom edge", () => {
    const scrollBy = jest.fn();
    const requestAnimationFrame = jest.fn(() => 17);
    const cancelAnimationFrame = jest.fn();
    const originalRequestAnimationFrame = window.requestAnimationFrame;
    const originalCancelAnimationFrame = window.cancelAnimationFrame;
    window.requestAnimationFrame = requestAnimationFrame;
    window.cancelAnimationFrame = cancelAnimationFrame;

    try {
      render(
        <I18nProvider>
          <div
            data-post-navigation-scroll-container
            style={{ height: 400, overflowY: "auto" }}
            ref={(node) => {
              if (node) {
                node.getBoundingClientRect = () => ({
                  top: 0,
                  bottom: 400,
                  left: 0,
                  right: 800,
                  width: 800,
                  height: 400,
                  x: 0,
                  y: 0,
                  toJSON: () => {},
                });
                node.scrollBy = scrollBy;
              }
            }}
          >
            <ListDetailNews
              listName="Reading list"
              hasNews
              isLoading={false}
              hasLoadError={false}
              listId="list-1"
              news={[
                { id: "post-1", text: "First post" },
                { id: "post-2", text: "Second post" },
              ]}
              sortMode="manual"
              canReorder
              onMovePost={jest.fn()}
              onSortChange={jest.fn()}
              postBehaviorContract={{}}
            />
          </div>
        </I18nProvider>
      );

      const handles = screen.getAllByRole("button", { name: "Drag to reorder this post" });
      const rows = document.querySelectorAll("[data-sortable-item]");
      const dataTransfer = {
        effectAllowed: "",
        dropEffect: "",
        setData: jest.fn(),
        setDragImage: jest.fn(),
      };

      fireEvent.dragStart(handles[0], { dataTransfer });
      expect(rows[0]).toHaveAttribute("data-dragging", "true");
      const dragOverEvent = createEvent.dragOver(rows[1], { dataTransfer });
      Object.defineProperty(dragOverEvent, "clientY", { value: 390 });
      fireEvent(rows[1], dragOverEvent);

      expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
      requestAnimationFrame.mock.calls[0][0]();
      expect(scrollBy).toHaveBeenCalledWith({ top: expect.any(Number) });
      expect(scrollBy.mock.calls[0][0].top).toBeGreaterThan(0);

      fireEvent.dragEnd(handles[0], { dataTransfer });
      expect(cancelAnimationFrame).toHaveBeenCalledWith(17);
    } finally {
      window.requestAnimationFrame = originalRequestAnimationFrame;
      window.cancelAnimationFrame = originalCancelAnimationFrame;
    }
  });
});
