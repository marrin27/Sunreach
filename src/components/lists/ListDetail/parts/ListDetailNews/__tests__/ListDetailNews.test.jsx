import { createEvent, fireEvent, render, screen, waitFor } from "@testing-library/react";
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

  it("auto-scrolls the list scroller while dragging near its bottom edge", async () => {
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
      // The dragged row is restyled one tick after drag start (see the component).
      await waitFor(() => expect(rows[0]).toHaveAttribute("data-dragging", "true"));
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

  describe("drop gap while dragging", () => {
    const ROW_HEIGHT = 100;
    const dataTransfer = () => ({
      effectAllowed: "",
      dropEffect: "",
      setData: jest.fn(),
      setDragImage: jest.fn(),
    });

    const renderSortable = (onMovePost = jest.fn()) => {
      render(
        <I18nProvider>
          <ListDetailNews
            listName="Reading list"
            hasNews
            isLoading={false}
            hasLoadError={false}
            listId="list-1"
            news={[
              { id: "post-1", text: "First post" },
              { id: "post-2", text: "Second post" },
              { id: "post-3", text: "Third post" },
            ]}
            sortMode="manual"
            canReorder
            onMovePost={onMovePost}
            onSortChange={jest.fn()}
            postBehaviorContract={{}}
          />
        </I18nProvider>
      );

      const rows = Array.from(document.querySelectorAll("[data-sortable-item]"));
      rows.forEach((row, index) => {
        Object.defineProperty(row, "offsetHeight", { value: ROW_HEIGHT });
        row.getBoundingClientRect = () => ({
          top: index * ROW_HEIGHT,
          bottom: (index + 1) * ROW_HEIGHT,
          left: 0,
          right: 800,
          width: 800,
          height: ROW_HEIGHT,
          x: 0,
          y: index * ROW_HEIGHT,
          toJSON: () => {},
        });
      });
      return rows;
    };

    const dragOverAt = (target, clientY, transfer) => {
      const event = createEvent.dragOver(target, { dataTransfer: transfer });
      Object.defineProperty(event, "clientY", { value: clientY });
      fireEvent(target, event);
    };

    const offsetOf = (row) => row.firstElementChild.style.transform;

    it("opens a gap by sliding the rows between the origin and the hovered slot", async () => {
      const rows = renderSortable();
      const transfer = dataTransfer();
      const handles = screen.getAllByRole("button", { name: "Drag to reorder this post" });

      fireEvent.dragStart(handles[0], { dataTransfer: transfer });
      await waitFor(() => expect(rows[0]).toHaveAttribute("data-dragging", "true"));
      dragOverAt(rows[2], 250, transfer);

      expect(offsetOf(rows[0])).toBe(`translateY(${ROW_HEIGHT * 2}px)`);
      expect(offsetOf(rows[1])).toBe(`translateY(${-ROW_HEIGHT}px)`);
      expect(offsetOf(rows[2])).toBe(`translateY(${-ROW_HEIGHT}px)`);
    });

    it("keeps the same target when the pointer is over the content that already slid", async () => {
      const rows = renderSortable();
      const transfer = dataTransfer();
      const handles = screen.getAllByRole("button", { name: "Drag to reorder this post" });

      fireEvent.dragStart(handles[0], { dataTransfer: transfer });
      await waitFor(() => expect(rows[0]).toHaveAttribute("data-dragging", "true"));
      dragOverAt(rows[1], 150, transfer);
      const before = rows.map(offsetOf);

      // The dragged post now sits where the pointer is: events coming from its
      // moved content must not flip the target back (that caused flickering).
      dragOverAt(rows[0].firstElementChild, 150, transfer);

      expect(rows.map(offsetOf)).toEqual(before);
    });

    it("moves the post to the slot under the pointer on drop", async () => {
      const onMovePost = jest.fn().mockResolvedValue(undefined);
      const rows = renderSortable(onMovePost);
      const transfer = dataTransfer();
      const handles = screen.getAllByRole("button", { name: "Drag to reorder this post" });

      fireEvent.dragStart(handles[0], { dataTransfer: transfer });
      await waitFor(() => expect(rows[0]).toHaveAttribute("data-dragging", "true"));
      const dropEvent = createEvent.drop(rows[2], { dataTransfer: transfer });
      Object.defineProperty(dropEvent, "clientY", { value: 250 });
      fireEvent(rows[2], dropEvent);

      expect(onMovePost).toHaveBeenCalledWith("list-1", "post-1", 2);
      await waitFor(() => expect(rows[0]).toHaveAttribute("data-dragging", "false"));
    });
  });
});
