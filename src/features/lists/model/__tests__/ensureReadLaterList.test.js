import {
  ensureReadLaterList,
  READ_LATER_LIST_ID,
} from "../ensureReadLaterList";

describe("ensureReadLaterList", () => {
  it("creates a private list for the current user when missing", () => {
    const lists = ensureReadLaterList([], {
      displayName: "Ada Lovelace",
      handle: "@ada",
    });

    expect(lists).toHaveLength(1);
    expect(lists[0]).toMatchObject({
      id: READ_LATER_LIST_ID,
      routeId: READ_LATER_LIST_ID,
      name: "Read later",
      visibility: "private",
      createdBy: {
        displayName: "Ada Lovelace",
        handle: "@ada",
        isCurrentUser: true,
      },
      news: [],
    });
  });

  it("keeps an existing list first without duplicating it", () => {
    const readLater = { id: READ_LATER_LIST_ID, news: [{ id: "saved-post" }] };
    const otherList = { id: "another-list" };

    expect(ensureReadLaterList([otherList, readLater])).toEqual([
      readLater,
      otherList,
    ]);
  });
});
